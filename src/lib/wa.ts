import { site } from '../site.config';
import { isPlaceholder } from './placeholders';

export function waLink(page: string, text?: string, number: string = site.salesWhatsApp): string {
  const message = text ?? `Hi, I'd like to know more about NaradWa. (${page})`;
  const who = isPlaceholder(number) ? '' : number;
  return `https://wa.me/${who}?text=${encodeURIComponent(message)}`;
}
