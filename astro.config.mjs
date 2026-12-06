import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const lab = process.env.NW_LAB === '1';

export default defineConfig({
  outDir: lab ? './dist-lab' : './dist',
  server: { port: Number(process.env.NW_PORT ?? 4799) },
  site: 'https://naradwa.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [sitemap({ filter: (p) => !/\/(404|lab)\//.test(p) })],
});
