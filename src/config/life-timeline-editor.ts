// Constants shared by the dev-only timeline editor integration
// (src/scripts/integrations/timeline-editor.ts) and its page
// (src/dev/timeline-editor.astro). No imports: astro.config.ts loads the
// integration without the tsconfig path aliases.

/** Route of the editor page on the dev server. */
export const LIFE_TIMELINE_EDITOR_ROUTE = '/timeline/editor';

/** Dev-server endpoint that reads (GET) and writes (PUT) the timeline data. */
export const LIFE_TIMELINE_EDITOR_API_PATH = '/__dev/timeline-editor';
