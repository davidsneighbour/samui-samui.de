// Dev-only editor for the /timeline/ data (see
// documentation/features/life-timeline-editor.md).
//
// Everything here runs only for `astro dev`: the `/timeline/editor/` route is
// injected only when `command === 'dev'`, and the read/write endpoint is a
// Vite dev-server middleware. `astro build` never sees either, so neither the
// page nor the endpoint can reach dist/ or the DreamHost origin.

import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration, AstroIntegrationLogger } from 'astro';
import type { ViteDevServer } from 'vite';
import {
  LIFE_TIMELINE_EDITOR_API_PATH,
  LIFE_TIMELINE_EDITOR_ROUTE,
} from '../../config/life-timeline-editor.ts';

const MAX_BODY_BYTES = 2 * 1024 * 1024;

const ENTRIES_FILE = 'src/data/life-timeline.json';
const POINTS_FILE = 'src/data/map-points.json';

type EditorRulesModule = typeof import('../../utils/life-timeline-editor');
type ValidationModule = typeof import('../../utils/life-timeline-validation');
type ConfigModule = typeof import('../../config/life-timeline');

function sendJson(
  response: ServerResponse,
  status: number,
  body: unknown,
): void {
  response.statusCode = status;
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.end(JSON.stringify(body));
}

async function readBody(request: IncomingMessage): Promise<string> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > MAX_BODY_BYTES) {
      throw new Error('The request body is too large.');
    }
    chunks.push(buffer);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * The dev server listens on the LAN (see `server.host` in astro.config.ts).
 * Only accept writes from a page served by this same dev server: browsers
 * always send `Origin` on a cross-origin or non-GET fetch, and a JSON
 * content type cannot be sent by a plain HTML form.
 */
function isSameOriginJsonRequest(request: IncomingMessage): boolean {
  const origin = request.headers.origin;
  // The mkcert dev server speaks HTTP/2, which sends `:authority`, not `Host`.
  const authority = request.headers[':authority'];
  const host =
    request.headers.host ??
    (typeof authority === 'string' ? authority : undefined);
  const contentType = request.headers['content-type'] ?? '';
  if (!origin || !host || !contentType.startsWith('application/json')) {
    return false;
  }
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

async function writeFileAtomic(filePath: string, content: string) {
  const temporaryPath = `${filePath}.editor-tmp`;
  await fs.writeFile(temporaryPath, content, 'utf8');
  await fs.rename(temporaryPath, filePath);
}

/** Formats the written files the same way the pre-commit hook expects (sorted keys, Biome layout). */
function formatWithBiome(rootDir: string, files: string[]): Promise<void> {
  const biome = path.join(rootDir, 'node_modules', '.bin', 'biome');
  return new Promise((resolve, reject) => {
    const child = spawn(biome, ['check', '--write', ...files], {
      cwd: rootDir,
      stdio: ['ignore', 'ignore', 'pipe'],
    });
    let stderr = '';
    child.stderr.on('data', (chunk: Buffer) => {
      stderr += chunk.toString('utf8');
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`biome exited with ${code}: ${stderr.trim()}`));
    });
  });
}

async function readData(rootDir: string): Promise<unknown> {
  const [entries, points] = await Promise.all([
    fs.readFile(path.join(rootDir, ENTRIES_FILE), 'utf8'),
    fs.readFile(path.join(rootDir, POINTS_FILE), 'utf8'),
  ]);
  return { entries: JSON.parse(entries), points: JSON.parse(points) };
}

async function handleSave(
  request: IncomingMessage,
  response: ServerResponse,
  server: ViteDevServer,
  rootDir: string,
  logger: AstroIntegrationLogger,
): Promise<void> {
  if (!isSameOriginJsonRequest(request)) {
    sendJson(response, 403, {
      errors: ['Only same-origin JSON requests may write timeline data.'],
    });
    return;
  }

  let draft: unknown;
  try {
    draft = JSON.parse(await readBody(request));
  } catch (error) {
    sendJson(response, 400, {
      errors: [`The request body is not valid JSON: ${String(error)}`],
    });
    return;
  }

  // Loaded through Vite so the `@utils/*` and `@config/*` aliases resolve and
  // the rules are exactly the ones the browser and `/timeline/` use.
  const rules = (await server.ssrLoadModule(
    '/src/utils/life-timeline-editor.ts',
  )) as EditorRulesModule;
  const validation = (await server.ssrLoadModule(
    '/src/utils/life-timeline-validation.ts',
  )) as ValidationModule;
  const config = (await server.ssrLoadModule(
    '/src/config/life-timeline.ts',
  )) as ConfigModule;
  const context = {
    currentYear: validation.getLifeTimelineCurrentYear(),
    startYear: config.LIFE_TIMELINE_CONFIG.startYear,
  };

  const shapeErrors = rules.getLifeTimelineEditorErrors(draft, context);
  if (shapeErrors.length > 0) {
    sendJson(response, 422, { errors: shapeErrors });
    return;
  }

  const data = rules.normaliseLifeTimelineEditorData(
    draft as Parameters<
      EditorRulesModule['normaliseLifeTimelineEditorData']
    >[0],
  );
  const errors = rules.getLifeTimelineEditorErrors(data, context);
  if (errors.length > 0) {
    sendJson(response, 422, { errors });
    return;
  }

  // Points first: a new entry may reference a point that is new in this save.
  await writeFileAtomic(
    path.join(rootDir, POINTS_FILE),
    `${JSON.stringify(data.points)}\n`,
  );
  await writeFileAtomic(
    path.join(rootDir, ENTRIES_FILE),
    `${JSON.stringify(data.entries)}\n`,
  );

  const warnings: string[] = [];
  try {
    await formatWithBiome(rootDir, [POINTS_FILE, ENTRIES_FILE]);
  } catch (error) {
    const message = `Saved, but Biome could not format the files: ${String(error)}`;
    logger.warn(message);
    warnings.push(message);
  }

  logger.info(
    `Saved ${data.entries.length} timeline entries and ${data.points.length} map points.`,
  );
  sendJson(response, 200, { data: await readData(rootDir), warnings });
}

export default function timelineEditor(): AstroIntegration {
  let rootDir = process.cwd();

  return {
    hooks: {
      'astro:config:setup': ({ command, config, injectRoute }) => {
        if (command !== 'dev') return;
        rootDir = fileURLToPath(config.root);
        injectRoute({
          entrypoint: './src/dev/timeline-editor.astro',
          pattern: LIFE_TIMELINE_EDITOR_ROUTE,
        });
      },
      'astro:server:setup': ({ server, logger }) => {
        server.middlewares.use(
          LIFE_TIMELINE_EDITOR_API_PATH,
          (request: IncomingMessage, response: ServerResponse) => {
            const handle = async () => {
              if (request.method === 'GET') {
                sendJson(response, 200, { data: await readData(rootDir) });
                return;
              }
              if (request.method === 'PUT') {
                await handleSave(request, response, server, rootDir, logger);
                return;
              }
              response.setHeader('Allow', 'GET, PUT');
              sendJson(response, 405, { errors: ['Method not allowed.'] });
            };
            handle().catch((error: unknown) => {
              logger.error(`Timeline editor request failed: ${String(error)}`);
              sendJson(response, 500, { errors: [String(error)] });
            });
          },
        );
        logger.info(`Timeline editor: ${LIFE_TIMELINE_EDITOR_ROUTE}/`);
      },
    },
    name: 'samui:timeline-editor',
  };
}
