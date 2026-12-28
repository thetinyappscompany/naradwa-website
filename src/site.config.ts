// A value beginning "TODO:" is a placeholder.
export const site = {
  name: 'NaradWa', url: 'https://naradwa.com', company: 'The Tiny Apps Company',
  salesWhatsApp: '919737566609',               // digits only, country code first, no "+"
  email: 'TODO:email', phone: 'TODO:phone', address: 'TODO:address', gstin: 'TODO:gstin',
  supportHours: 'TODO:hours',
  founder: { name: 'TODO:founder-name', role: 'Founder', photo: 'TODO:founder-photo', note: 'TODO:founder-note' },
  show: { prices: false, trial: false, stories: false, chatIsDemo: false,
          industries: true,                    // the five pages at /for/<trade>/ (Task 18)
          trust: { gstInvoice: false, supportHours: false, dataLocation: false, madeInIndia: false } },
  // Printed on the Privacy page (the first three) and the Terms page (the last).
  legal: { countingTool: 'TODO:counting-tool', webHost: 'TODO:web-host',
           grievanceOfficer: 'TODO:grievance-officer', governingLaw: 'TODO:governing-law' },
  legalReviewed: false,                        // true only after the lawyer has read Privacy and Terms; hides their draft box
  trialUrl: 'https://my.naradwa.com/',         // used only when show.trial is on
  analytics: { provider: 'none' },             // the tool is chosen at go-live (docs/go-live.md)
};
