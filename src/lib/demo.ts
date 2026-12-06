export interface DemoFields { name: string; company: string; teamSize: string; goodTime: string }

const MAX = 120;

// One line per field: whitespace runs become one space, then cap by code points.
function clean(v: string): string {
  return [...v.replace(/\s+/g, ' ').trim()].slice(0, MAX).join('').trimEnd();
}

export function demoMessage(f: DemoFields, page: string): string {
  return [
    "Hi, I'd like a demo of NaradWa.",
    `Name: ${clean(f.name)}`,
    `Company: ${clean(f.company)}`,
    `Team size: ${clean(f.teamSize)}`,
    `Good time: ${clean(f.goodTime)}`,
    `(Demo form, ${page})`,
  ].join('\n');
}
