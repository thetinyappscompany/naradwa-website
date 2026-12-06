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
  // The licence forbids changing the files, so the local provider serves them whole (tests/site/fonts.test.ts).
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Zodiak',
      cssVariable: '--font-serif',
      fallbacks: ['Georgia', 'serif'],
      display: 'swap',
      options: {
        variants: [
          font('Zodiak-Bold', 700),
          font('Zodiak-Extrabold', 800),
          font('Zodiak-ExtraboldItalic', 800, 'italic'),
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Switzer',
      cssVariable: '--font-sans',
      fallbacks: ['system-ui', 'sans-serif'],
      display: 'swap',
      options: {
        variants: [
          font('Switzer-Regular', 400),
          font('Switzer-Medium', 500),
          font('Switzer-Semibold', 600),
        ],
      },
    },
  ],
});
