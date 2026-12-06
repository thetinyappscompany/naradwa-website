import { neverSay } from '../data/never-say';

export interface Hit {
  rule: string;
  excerpt: string;
}

const AROUND = 30;

function pathMatches(list: string[] | undefined, path: string): boolean {
  return (list ?? []).some((p) => (p.endsWith('*') ? path.startsWith(p.slice(0, -1)) : path === p));
}

function excerpt(text: string, index: number, length: number): string {
  const start = Math.max(0, index - AROUND);
  const end = Math.min(text.length, index + length + AROUND);
  return (start > 0 ? '…' : '') + text.slice(start, end).replace(/\s+/g, ' ') + (end < text.length ? '…' : '');
}

/** Every banned word or claim found in `text`, given the page it sits on. */
export function findBanned(text: string, pagePath: string): Hit[] {
  const hits: Hit[] = [];
  for (const rule of neverSay) {
    for (const pattern of rule.patterns) {
      if (pathMatches(pattern.allow, pagePath)) continue;
      let subject = text;
      for (const s of pattern.strip ?? []) {
        if (!s.paths || pathMatches(s.paths, pagePath)) subject = subject.replace(s.re, '');
      }
      const flags = pattern.re.flags.includes('g') ? pattern.re.flags : pattern.re.flags + 'g';
      for (const m of subject.matchAll(new RegExp(pattern.re.source, flags))) {
        hits.push({ rule: rule.name, excerpt: excerpt(subject, m.index, m[0].length) });
      }
    }
  }
  return hits;
}
