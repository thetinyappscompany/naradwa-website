// Reads the title a page file hands to <Base>, so share cards never copy words.
const NAMED: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };

function decode(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === '#') {
      const n = e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return String.fromCodePoint(n);
    }
    return NAMED[e.toLowerCase()] ?? m;
  });
}

/** The `title="..."` of the page's <Base ...>: a whole attribute name (not data-title), entities decoded. */
export function readBaseTitle(source: string, path: string): string {
  const m = source.match(/<Base\s[^>]*?\stitle="([^"]+)"/s) ?? source.match(/<Base\s+title="([^"]+)"/s);
  if (!m) throw new Error(`No title="..." found on <Base> in the page file for ${path}`);
  return decode(m[1]);
}

export const withoutBrand = (t: string) => t.replace(/\s*\|\s*NaradWa$/, '');
