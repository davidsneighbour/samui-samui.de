import fs from 'node:fs/promises';
import {
  createServer,
  type IncomingMessage,
  type ServerResponse,
} from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Element, ElementContent, Root } from 'hast';
import { toHtml } from 'hast-util-to-html';
import mermaid from 'mermaid';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import { visit } from 'unist-util-visit';

const scriptPath = fileURLToPath(import.meta.url);
const projectRoot = path.resolve(path.dirname(scriptPath), '../..');
const defaultDocumentationRoot = path.join(projectRoot, 'documentation');
const defaultHost = '127.0.0.1';
const defaultPort = 4322;

export interface DocumentationPage {
  filePath: string;
  routePath: string;
  title: string;
}

export interface DocumentationServerOptions {
  documentationRoot?: string;
  host?: string;
  port?: number;
}

interface DocumentationNavGroup {
  pages: DocumentationPage[];
  title: string;
}

interface ParsedOptions {
  documentationRoot: string;
  host: string;
  port: number;
}

const documentationNavCategoryOrder = [
  'components',
  'content',
  'features',
  'repository',
];

const documentationNavCategoryTitles: Record<string, string> = {
  components: 'Components',
  content: 'Content',
  features: 'Features',
  repository: 'Repository',
};

const diagramSchemes = [
  { name: 'light', theme: 'default' },
  { name: 'dark', theme: 'dark' },
] as const;

function isMermaidCode(node: ElementContent | undefined): node is Element {
  return (
    node?.type === 'element' &&
    node.tagName === 'code' &&
    Array.isArray(node.properties['className']) &&
    node.properties['className'].includes('language-mermaid')
  );
}

/**
 * Renders one diagram once per colour scheme; the page CSS shows the matching
 * one. A diagram that Mermaid rejects keeps its source, below the error.
 */
async function renderDiagram(
  source: string,
  id: string,
  sourceBlock: Element,
): Promise<ElementContent[]> {
  try {
    const drawings: ElementContent[] = [];
    for (const { name, theme } of diagramSchemes) {
      const { svg, width } = await mermaid.render(`${id}-${name}`, source, {
        config: { theme },
      });
      drawings.push({
        children: [{ type: 'raw', value: svg }],
        properties: {
          className: [`diagram-${name}`],
          style: `width: ${Math.ceil(width)}px`,
        },
        tagName: 'div',
        type: 'element',
      });
    }
    return [
      {
        children: drawings,
        // Focusable, so that a wide diagram can be scrolled with the keyboard.
        properties: {
          ariaLabel: 'Diagram',
          className: ['diagram'],
          tabIndex: 0,
        },
        tagName: 'figure',
        type: 'element',
      },
    ];
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return [
      {
        children: [
          { type: 'text', value: `Mermaid diagram error: ${message}` },
        ],
        properties: { className: ['diagram-error'] },
        tagName: 'pre',
        type: 'element',
      },
      sourceBlock,
    ];
  }
}

/** Replaces `mermaid` code blocks with diagrams that are rendered on the server. */
function rehypeMermaid() {
  return async (tree: Root): Promise<void> => {
    const blocks: { code: Element; parent: Element | Root; pre: Element }[] =
      [];

    visit(tree, 'element', (node, _index, parent) => {
      const code = node.children[0];
      if (
        node.tagName === 'pre' &&
        isMermaidCode(code) &&
        (parent?.type === 'element' || parent?.type === 'root')
      ) {
        blocks.push({ code, parent, pre: node });
      }
    });

    for (const [index, { code, parent, pre }] of blocks.entries()) {
      const source = code.children
        .map((child) => (child.type === 'text' ? child.value : ''))
        .join('');
      const rendered = await renderDiagram(source, `diagram-${index + 1}`, pre);
      parent.children.splice(parent.children.indexOf(pre), 1, ...rendered);
    }
  };
}

const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype)
  .use(rehypeMermaid);

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function isMarkdownFile(filePath: string): boolean {
  return filePath.endsWith('.md');
}

function isWithinDirectory(parent: string, child: string): boolean {
  const relativePath = path.relative(parent, child);
  return (
    relativePath === '' ||
    (!relativePath.startsWith('..') && !path.isAbsolute(relativePath))
  );
}

function routePathFromFile(
  documentationRoot: string,
  filePath: string,
): string {
  const relativePath = path
    .relative(documentationRoot, filePath)
    .replaceAll(path.sep, '/');
  return relativePath === 'index.md' ? '/' : `/${relativePath}`;
}

function titleFromMarkdown(markdown: string, fallback: string): string {
  const heading = markdown.match(/^#\s+(.+?)\s*$/m)?.[1];
  return (
    heading ??
    fallback
      .replace(
        /(?:^|-)([a-z])/g,
        (_, letter: string) => ` ${letter.toUpperCase()}`,
      )
      .trim()
  );
}

function categoryFromRoutePath(routePath: string): string {
  const firstSegment = routePath.split('/').filter(Boolean)[0];
  return firstSegment && firstSegment in documentationNavCategoryTitles
    ? firstSegment
    : 'repository';
}

function groupDocumentationPages(
  pages: DocumentationPage[],
): DocumentationNavGroup[] {
  const groupedPages = new Map<string, DocumentationPage[]>();

  for (const page of pages) {
    const category = categoryFromRoutePath(page.routePath);
    groupedPages.set(category, [...(groupedPages.get(category) ?? []), page]);
  }

  return [...groupedPages.entries()]
    .sort(([a], [b]) => {
      const aIndex = documentationNavCategoryOrder.indexOf(a);
      const bIndex = documentationNavCategoryOrder.indexOf(b);
      return aIndex - bIndex;
    })
    .map(([category, groupPages]) => ({
      pages: groupPages,
      title: documentationNavCategoryTitles[category] ?? category,
    }));
}

async function fileExists(filePath: string): Promise<boolean> {
  try {
    const stats = await fs.stat(filePath);
    return stats.isFile();
  } catch {
    return false;
  }
}

async function collectMarkdownFiles(directory: string): Promise<string[]> {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(directory, entry.name);
      if (entry.isDirectory()) {
        return collectMarkdownFiles(entryPath);
      }
      return isMarkdownFile(entryPath) ? [entryPath] : [];
    }),
  );
  return files.flat().sort((a, b) => a.localeCompare(b));
}

export async function listDocumentationPages(
  documentationRoot = defaultDocumentationRoot,
): Promise<DocumentationPage[]> {
  const root = path.resolve(documentationRoot);
  const files = await collectMarkdownFiles(root);

  return Promise.all(
    files.map(async (filePath) => {
      const markdown = await fs.readFile(filePath, 'utf8');
      const fallbackTitle = path.basename(filePath, '.md');
      return {
        filePath,
        routePath: routePathFromFile(root, filePath),
        title: titleFromMarkdown(markdown, fallbackTitle),
      };
    }),
  );
}

export async function resolveDocumentationFile(
  documentationRoot: string,
  requestPath: string,
): Promise<string | undefined> {
  const root = path.resolve(documentationRoot);
  const decodedPath = decodeURIComponent(requestPath.split('?')[0] ?? '/');
  const normalizedPath = decodedPath === '/' ? '/index.md' : decodedPath;
  const candidates = normalizedPath.endsWith('.md')
    ? [normalizedPath]
    : [
        `${normalizedPath.replace(/\/$/, '')}.md`,
        `${normalizedPath.replace(/\/$/, '')}/index.md`,
      ];

  for (const candidate of candidates) {
    const absolutePath = path.resolve(root, `.${candidate}`);
    if (!isWithinDirectory(root, absolutePath)) {
      return undefined;
    }
    if (await fileExists(absolutePath)) {
      return absolutePath;
    }
  }

  return undefined;
}

export async function renderDocumentationPage(
  markdown: string,
  currentPage: DocumentationPage,
  pages: DocumentationPage[],
): Promise<string> {
  // `raw` nodes only hold the SVG of `rehypeMermaid`: remark-rehype drops the
  // raw HTML of the Markdown source.
  const html = toHtml(
    await markdownProcessor.run(markdownProcessor.parse(markdown)),
    { allowDangerousHtml: true },
  );
  const nav = groupDocumentationPages(pages)
    .map((group) => {
      const links = group.pages
        .map((page) => {
          const active = page.routePath === currentPage.routePath;
          const ariaCurrent = active ? ' aria-current="page"' : '';
          return `<li><a href="${escapeHtml(page.routePath)}"${ariaCurrent}>${escapeHtml(page.title)}</a></li>`;
        })
        .join('\n');
      const isActiveGroup = group.pages.some(
        (page) => page.routePath === currentPage.routePath,
      );
      const open = isActiveGroup ? ' open' : '';
      return `<li class="nav-group"><details${open}><summary><h2>${escapeHtml(group.title)}</h2></summary><ul>${links}</ul></details></li>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(currentPage.title)} | Documentation</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #f8f5ef;
      --surface: #fffaf2;
      --text: #27231e;
      --muted: #6b6258;
      --border: #dfd4c5;
      --accent: #9f2f24;
      --code: #efe6d8;
    }

    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #171512;
        --surface: #211e19;
        --text: #f4eadc;
        --muted: #b8aa99;
        --border: #3f382f;
        --accent: #e98b7f;
        --code: #302a22;
      }
    }

    * {
      box-sizing: border-box;
    }

    body {
      margin: 0;
      background: var(--bg);
      color: var(--text);
      font: 16px/1.65 system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    }

    .layout {
      display: grid;
      grid-template-columns: minmax(14rem, 20rem) minmax(0, 1fr);
      min-height: 100vh;
    }

    nav {
      border-right: 1px solid var(--border);
      background: var(--surface);
      padding: 1.5rem;
    }

    nav h1 {
      margin: 0 0 1rem;
      font-size: 1rem;
    }

    nav ul {
      list-style: none;
      margin: 0;
      padding: 0;
    }

    .nav-group + .nav-group {
      margin-top: 1rem;
    }

    .nav-group summary {
      cursor: pointer;
      list-style: none;
    }

    .nav-group summary::-webkit-details-marker {
      display: none;
    }

    .nav-group summary::before {
      content: "▸";
      display: inline-block;
      font-size: 0.65rem;
      margin-right: 0.35rem;
      transition: transform 0.15s ease;
    }

    .nav-group details[open] > summary::before {
      transform: rotate(90deg);
    }

    .nav-group h2 {
      color: var(--text);
      display: inline;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0;
      margin: 0 0 0.3rem;
      text-transform: uppercase;
    }

    nav a {
      display: block;
      border-radius: 0.35rem;
      color: var(--muted);
      padding: 0.25rem 0.4rem;
      text-decoration: none;
    }

    nav a:hover,
    nav a[aria-current="page"] {
      background: var(--code);
      color: var(--text);
    }

    main {
      min-width: 0;
      padding: 2.5rem clamp(1.25rem, 5vw, 4rem);
    }

    main > * {
      max-width: 48rem;
    }

    /* Diagrams keep their natural size: they may use the full column, and
       scroll when they are wider than that. */
    main > .diagram {
      max-width: 100%;
    }

    .diagram {
      margin: 1.5rem 0;
      overflow-x: auto;
      width: fit-content;
    }

    .diagram svg {
      display: block;
    }

    .diagram-dark {
      display: none;
    }

    @media (prefers-color-scheme: dark) {
      .diagram-light {
        display: none;
      }

      .diagram-dark {
        display: block;
      }
    }

    .diagram-error {
      border: 1px solid var(--accent);
      white-space: pre-wrap;
    }

    a {
      color: var(--accent);
    }

    pre,
    code {
      background: var(--code);
      border-radius: 0.3rem;
    }

    code {
      padding: 0.1rem 0.25rem;
    }

    pre {
      overflow-x: auto;
      padding: 1rem;
    }

    pre code {
      padding: 0;
    }

    blockquote {
      border-left: 0.25rem solid var(--border);
      color: var(--muted);
      margin-left: 0;
      padding-left: 1rem;
    }

    table {
      border-collapse: collapse;
      width: 100%;
    }

    th,
    td {
      border: 1px solid var(--border);
      padding: 0.35rem 0.5rem;
      text-align: left;
      vertical-align: top;
    }

    img {
      max-width: 100%;
    }

    @media (max-width: 48rem) {
      .layout {
        display: block;
      }

      nav {
        border-bottom: 1px solid var(--border);
        border-right: 0;
      }
    }
  </style>
</head>
<body>
  <div class="layout">
    <nav aria-label="Documentation">
      <h1><a href="/">Documentation</a></h1>
      <ul>
        ${nav}
      </ul>
    </nav>
    <main>
      ${html}
    </main>
  </div>
</body>
</html>`;
}

function send(
  response: ServerResponse,
  statusCode: number,
  body: string,
): void {
  response.writeHead(statusCode, {
    'Content-Length': Buffer.byteLength(body),
    'Content-Type': 'text/html; charset=utf-8',
  });
  response.end(body);
}

async function handleRequest(
  documentationRoot: string,
  request: IncomingMessage,
  response: ServerResponse,
): Promise<void> {
  const requestUrl = new URL(request.url ?? '/', 'http://documentation.local');
  const filePath = await resolveDocumentationFile(
    documentationRoot,
    requestUrl.pathname,
  );

  if (!filePath) {
    send(
      response,
      404,
      '<!doctype html><title>Not found</title><h1>Not found</h1>',
    );
    return;
  }

  const pages = await listDocumentationPages(documentationRoot);
  const routePath = routePathFromFile(
    path.resolve(documentationRoot),
    filePath,
  );
  const markdown = await fs.readFile(filePath, 'utf8');
  const currentPage = pages.find((page) => page.routePath === routePath) ?? {
    filePath,
    routePath,
    title: titleFromMarkdown(markdown, path.basename(filePath, '.md')),
  };

  send(
    response,
    200,
    await renderDocumentationPage(markdown, currentPage, pages),
  );
}

function parseOptions(args: string[], env: NodeJS.ProcessEnv): ParsedOptions {
  const options: ParsedOptions = {
    documentationRoot: defaultDocumentationRoot,
    host: env['DOCS_HOST'] ?? defaultHost,
    port: Number.parseInt(env['DOCS_PORT'] ?? `${defaultPort}`, 10),
  };

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const next = args[index + 1];

    if (arg === '--host' && next) {
      options.host = next;
      index += 1;
    } else if (arg === '--port' && next) {
      options.port = Number.parseInt(next, 10);
      index += 1;
    } else if (arg === '--root' && next) {
      options.documentationRoot = path.resolve(next);
      index += 1;
    } else {
      throw new Error(`Unknown or incomplete option: ${arg}`);
    }
  }

  if (!Number.isInteger(options.port) || options.port <= 0) {
    throw new Error(`Invalid documentation server port: ${options.port}`);
  }

  return options;
}

export function startDocumentationServer({
  documentationRoot = defaultDocumentationRoot,
  host = defaultHost,
  port = defaultPort,
}: DocumentationServerOptions = {}) {
  const server = createServer((request, response) => {
    handleRequest(documentationRoot, request, response).catch(
      (error: unknown) => {
        console.error(error);
        send(
          response,
          500,
          '<!doctype html><title>Error</title><h1>Server error</h1>',
        );
      },
    );
  });

  server.listen(port, host, () => {
    console.log(`Documentation server running at http://${host}:${port}/`);
  });

  server.on('error', (error: NodeJS.ErrnoException) => {
    if (error.code === 'EADDRINUSE') {
      console.error(`Documentation server port ${port} is already in use.`);
      return;
    }

    if (error.code === 'EPERM') {
      console.error(
        `Documentation server cannot listen on ${host}:${port}: permission denied.`,
      );
      return;
    }

    console.error(error);
  });

  return server;
}

if (process.argv[1] && path.resolve(process.argv[1]) === scriptPath) {
  try {
    startDocumentationServer(parseOptions(process.argv.slice(2), process.env));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
