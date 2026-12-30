import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const lab = process.env.NW_LAB === '1';
const font = (file, weight, style = 'normal') => ({ src: [`./src/assets/fonts/${file}.woff2`], weight, style });

export default defineConfig({
  outDir: lab ? './dist-lab' : './dist',
  server: { port: Number(process.env.NW_PORT ?? 4799) },
  site: 'https://naradwa.com',
  output: 'static',
  trailingSlash: 'always',
  build: { format: 'directory' },
  compressHTML: true,
  integrations: [sitemap({ filter: (p) => !/\/(404|lab)\//.test(p) })],
  // Both are open fonts (SIL OFL, licences beside the files). Anek Latin is cut to one width, 112%.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Anek Latin',
      cssVariable: '--font-head',
      fallbacks: ['system-ui', 'sans-serif'],
      display: 'swap',
      options: { variants: [font('AnekLatin-Wide', '600 800')] },
    },
    {
      provider: fontProviders.local(),
      name: 'Geist',
      cssVariable: '--font-body',
      fallbacks: ['system-ui', 'sans-serif'],
      display: 'swap',
      options: { variants: [font('Geist', '100 900')] },
    },
  ],
});
