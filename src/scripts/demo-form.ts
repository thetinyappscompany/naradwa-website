// The demo form. It stores nothing and sends nothing to us: on submit it opens WhatsApp in a new
// tab with the four answers typed in (demoMessage), addressed to the sales number (waLink), and
// counts one 'demo_sent' with the page name only, never anything typed.
// The fields sit in a disabled fieldset in the HTML, so with scripts off nothing can be sent
// (a plain form would put the answers into this site's own address); this script switches it on.
import { demoMessage, type DemoFields } from '../lib/demo';
import { track } from '../lib/track';
import { waLink } from '../lib/wa';

const FIELDS: (keyof DemoFields)[] = ['name', 'company', 'teamSize', 'goodTime'];
const EMPTY = 'Please fill this in.';

function setUp(form: HTMLFormElement) {
  const page = form.dataset.page ?? document.body.dataset.page ?? '';
  const status = form.querySelector<HTMLElement>('[data-demo-status]');
  const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;

  form.querySelector('fieldset')?.removeAttribute('disabled');

  // "required" lets a field of only spaces through; this closes that gap.
  const checkBlank = (el: HTMLInputElement) => el.setCustomValidity(el.value.trim() || !el.value ? '' : EMPTY);
  for (const name of FIELDS) input(name).addEventListener('input', (e) => checkBlank(e.target as HTMLInputElement));

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    FIELDS.forEach((name) => checkBlank(input(name)));
    if (!form.reportValidity()) return;
    const fields = Object.fromEntries(FIELDS.map((name) => [name, input(name).value])) as unknown as DemoFields;
    window.open(waLink(page, demoMessage(fields, page)), '_blank', 'noopener');
    track('demo_sent', { page });
    if (status) status.textContent = status.dataset.demoStatus ?? '';
  });
}

document.querySelectorAll<HTMLFormElement>('form[data-demo-form]').forEach(setUp);
