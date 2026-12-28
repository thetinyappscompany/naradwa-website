// Lists everything src/lib/golive.ts still finds open in the settings. Exit 1 if any, else 0.
import { goLiveBlanks } from '../src/lib/golive.ts';
import { site } from '../src/site.config.ts';

const left = goLiveBlanks(site);
if (left.length) {
  console.log(left.join('\n'));
  process.exit(1);
}
console.log('All settings are filled in. Ready to go live.');
