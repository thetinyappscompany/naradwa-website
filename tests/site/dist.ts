import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { HTMLElement, NodeType, parse, type Node } from 'node-html-parser';

export interface Page {
  path: string;
  root: HTMLElement;
  text: string;
}

const DIST = fileURLToPath(new URL('../../dist', import.meta.url));
const SKIP_TAGS = new Set(['SCRIPT', 'STYLE']);
const INLINE_TAGS = new Set([
  'A', 'ABBR', 'B', 'BDI', 'BDO', 'CITE', 'CODE', 'DATA', 'EM', 'I', 'KBD', 'MARK', 'Q', 'S', 'SAMP',
  'SMALL', 'SPAN', 'STRONG', 'SUB', 'SUP', 'TIME', 'U', 'VAR', 'WBR',
]);

const squash = (s: string) => s.replace(/\s+/g, ' ').trim();

function bodyText(root: HTMLElement): { body: string; attrs: string[] } {
  let body = '';
  const attrs: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === NodeType.TEXT_NODE) {
      body += node.text;
      return;
    }
    if (!(node instanceof HTMLElement)) return;
    if (SKIP_TAGS.has(node.tagName) || node.hasAttribute('data-ns-skip')) return;
    for (const a of ['alt', 'aria-label']) {
      const v = node.getAttribute(a);
      if (v) attrs.push(v);
    }
    const inline = INLINE_TAGS.has(node.tagName);
    if (!inline) body += ' ';
    node.childNodes.forEach(walk);
    if (!inline) body += ' ';
  };
  walk(root.querySelector('body') ?? root);
  return { body, attrs };
}

const SHARE_TAGS = [
  'meta[property="og:title"]',
  'meta[property="og:description"]',
  'meta[name="twitter:title"]',
  'meta[name="twitter:description"]',
];
const LD_TEXT_KEYS = new Set(['name', 'alternateName', 'headline', 'description']);

/** The words a reader or a search result could show from the JSON-LD: names, headlines, descriptions. */
function ldText(value: unknown, out: string[] = []): string[] {
  if (Array.isArray(value)) value.forEach((v) => ldText(v, out));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      if (LD_TEXT_KEYS.has(k) && typeof v === 'string') out.push(v);
      else ldText(v, out);
    }
  }
  return out;
}

function jsonLdText(root: HTMLElement, path: string): string[] {
  return root.querySelectorAll('script[type="application/ld+json"]').flatMap((s) => {
    try {
      return ldText(JSON.parse(s.text));
    } catch (e) {
      throw new Error(`Broken JSON-LD on ${path}: ${(e as Error).message}`);
    }
  });
}

function pageFrom(path: string, html: string): Page {
  const root = parse(html);
  const title = root.querySelector('title')?.text ?? '';
  const description = root.querySelector('meta[name="description"]')?.getAttribute('content') ?? '';
  const share = SHARE_TAGS.flatMap((sel) => root.querySelector(sel)?.getAttribute('content') || []);
  const { body, attrs } = bodyText(root);
  const text = [title, description, body, ...attrs, ...share, ...jsonLdText(root, path)].map(squash).join('\n');
  return { path, root, text };
}

function indexFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return indexFiles(full);
    return name === 'index.html' ? [full] : [];
  });
}

/** Every built page in `dist/`, sorted by path. Run `npm run build` first. */
export function loadPages(dist: string = DIST): Page[] {
  if (!existsSync(dist)) {
    throw new Error(`No built site found at ${dist}. Run "npm run build" first.`);
  }
  const pages = indexFiles(dist).map((file) => {
    const dir = relative(dist, join(file, '..')).split(sep).join('/');
    return pageFrom(dir ? `/${dir}/` : '/', readFileSync(file, 'utf8'));
  });
  const notFound = join(dist, '404.html');
  if (existsSync(notFound)) pages.push(pageFrom('/404/', readFileSync(notFound, 'utf8')));
  return pages.sort((a, b) => a.path.localeCompare(b.path));
}
