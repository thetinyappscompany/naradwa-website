// A value beginning "TODO:" is a placeholder.
export const site = {
  name: 'NaradWa', url: 'https://naradwa.com', company: 'The Tiny Apps Company',
  salesWhatsApp: 'TODO:sales-number',          // digits only, country code first, no "+"
  email: 'TODO:email', phone: 'TODO:phone', address: 'TODO:address', gstin: 'TODO:gstin',
  supportHours: 'TODO:hours',
  founder: { name: 'TODO:founder-name', role: 'Founder', photo: 'TODO:founder-photo', note: 'TODO:founder-note' },
  show: { prices: false, trial: false, stories: false, chatIsDemo: false,
          industries: false,                   // Task 18 switches this on when the five pages exist
          trust: { gstInvoice: false, supportHours: false, dataLocation: false, madeInIndia: false } },
  trialUrl: 'https://my.naradwa.com/',         // used only when show.trial is on
  analytics: { provider: 'none' },             // the tool is chosen at go-live (docs/go-live.md)
};
