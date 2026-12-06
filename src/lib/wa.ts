import { site } from '../site.config';
import { isPlaceholderNumber } from './placeholders';

export function waLink(page: string, text?: string, number: string = site.salesWhatsApp): string {
  const message = text ?? `Hi, I'd like to know more about NaradWa. (${page})`;
  // A hand-typed "+91 98765-43210" works; a number with no digits gives the numberless link.
  const who = isPlaceholderNumber(number) ? '' : number.replace(/\D/g, '');
  return `https://wa.me/${who}?text=${encodeURIComponent(message)}`;
}
