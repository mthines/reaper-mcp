import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const lib = (name: string) => resolve(__dirname, `../../libs/${name}/src/index.ts`);

export default defineConfig({
  resolve: { alias: { '@reaper-mcp/collection-api': lib('collection-api') } },
  test: { globals: true, environment: 'node', watch: false, passWithNoTests: true },
});
