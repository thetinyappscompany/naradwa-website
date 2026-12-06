// Click counting. Only the event name, the page name and the place on the page are ever sent:
// never a link address, and never anything typed into a form.

export type TrackEvent = 'cta_whatsapp' | 'cta_demo' | 'demo_sent' | 'switch_used' | 'guide_read_75';

export interface TrackProps {
  page: string;
  place?: string;
}

export const TRACK_EVENTS: readonly TrackEvent[] = ['cta_whatsapp', 'cta_demo', 'demo_sent', 'switch_used', 'guide_read_75'];

declare global {
  interface Window {
    /** The one hook the chosen counting tool is wired to at go-live (docs/go-live.md). */
    nwAnalytics?: (name: TrackEvent, props: TrackProps) => void;
  }
}

export function track(name: TrackEvent, props: TrackProps): void {
  // Copy only the two known fields, so nothing else a caller passes can leak out.
  const clean: TrackProps = { page: props.page };
  if (props.place) clean.place = props.place;
  window.dispatchEvent(new CustomEvent('nw:track', { detail: { name, ...clean } }));
  window.nwAnalytics?.(name, clean);
}
