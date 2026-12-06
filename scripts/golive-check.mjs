// Lists every settings value still starting "TODO:". Exit 1 if any, else 0.
import { site } from '../src/site.config.ts';
import { findPlaceholders } from '../src/lib/placeholders.ts';

const left = findPlaceholders(site);
if (left.length) {
  console.log(left.join('\n'));
  process.exit(1);
}
console.log('All settings are filled in. Ready to go live.');
