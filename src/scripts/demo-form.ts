// The demo form. It stores nothing and sends nothing to us: on submit it opens WhatsApp in a new
// tab with the four answers typed in (demoMessage), addressed to the sales number (waLink), and
// counts one 'demo_sent' with the page name only, never anything typed.
// The form is method="dialog" with no action, so a native submit (scripts off, or before this
// runs) sends nothing and never puts the answers into this site's own address.
import { demoMessage, type DemoFields } from '../lib/demo';
import { track } from '../lib/track';
import { waLink } from '../lib/wa';

const FIELDS: (keyof DemoFields)[] = ['name', 'company', 'teamSize', 'goodTime'];
const EMPTY = 'Please fill this in.';

// "required" lets a field of only spaces through; this closes that gap.
function checkBlank(el: HTMLInputElement) {
  el.setCustomValidity(el.value.trim() || !el.value ? '' : EMPTY);
}

const input = (form: HTMLFormElement, name: string) => form.elements.namedItem(name) as HTMLInputElement;

function onSubmit(e: SubmitEvent) {
  e.preventDefault();
  const form = e.currentTarget as HTMLFormElement;
  FIELDS.forEach((name) => checkBlank(input(form, name)));
  if (!form.reportValidity()) return;
  const page = form.dataset.page ?? document.body.dataset.page ?? '';
  const fields = Object.fromEntries(FIELDS.map((name) => [name, input(form, name).value])) as unknown as DemoFields;
  window.open(waLink(page, demoMessage(fields, page)), '_blank', 'noopener');
  track('demo_sent', { page });
  // A blocked new tab cannot be detected, so the line says what should have happened.
  const status = form.querySelector<HTMLElement>('[data-demo-status]');
  if (status) status.textContent = status.dataset.demoStatus ?? '';
}

function setUp(form: HTMLFormElement) {
  // The submit listener comes first, before any other work.
  form.addEventListener('submit', onSubmit);
  for (const name of FIELDS) input(form, name).addEventListener('input', (e) => checkBlank(e.target as HTMLInputElement));
}

document.querySelectorAll<HTMLFormElement>('form[data-demo-form]').forEach(setUp);
