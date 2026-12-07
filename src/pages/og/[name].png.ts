// One share picture per page: home, the main and more menus, every guide and every trade page.
// The title on each card is the page's own title (the page file's `title`, or the collection entry's).
import type { APIRoute, GetStaticPaths } from 'astro';
import { getCollection } from 'astro:content';
import { MAIN, MORE } from '../../data/nav';
import { ogCard } from '../../lib/og';
import { ogName } from '../../lib/seo';

const sources = import.meta.glob('../*.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;
const nested = import.meta.glob('../guides/index.astro', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** The `title="..."` a static page hands to Base, read from its own file so the words are never copied. */
function pageTitle(path: string): string {
  const key = path === '/' ? '../index.astro' : path === '/guides/' ? '../guides/index.astro' : `..${path.slice(0, -1)}.astro`;
  const src = sources[key] ?? nested[key];
  const m = src?.match(/<Base[^>]*?\btitle="([^"]+)"/s);
  if (!m) throw new Error(`No title="..." found in the page file for ${path}`);
  return m[1];
}

const clean = (t: string) => t.replace(/\s*\|\s*NaradWa$/, '');

export const getStaticPaths = (async () => {
  const statics = ['/', ...MAIN.map((i) => i.path), ...MORE.map((i) => i.path)];
  const guides = await getCollection('guides');
  const trades = await getCollection('industries');
  const cards = [
    ...statics.map((path) => ({ path, title: pageTitle(path) })),
    ...guides.map((g) => ({ path: `/guides/${g.id}/`, title: g.data.title })),
    ...trades.map((t) => ({ path: `/for/${t.id}/`, title: t.data.title })),
  ];
  return cards.map(({ path, title }) => ({ params: { name: ogName(path) }, props: { title: clean(title) } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props }) =>
  new Response(await ogCard(props.title as string), { headers: { 'Content-Type': 'image/png' } });
