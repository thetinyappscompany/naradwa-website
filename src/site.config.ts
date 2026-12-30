// A value beginning "TODO:" is a placeholder.
export const site = {
  name: 'NaradWa', url: 'https://naradwa.com', company: 'The Tiny Apps Company',
  salesWhatsApp: '919737566609',               // digits only, country code first, no "+"
  email: 'connect@naradwa.com', phone: '+91 97375 66609', address: 'TODO:address',
  supportHours: 'Monday to Friday, 11 am to 6 pm',
  founder: { name: 'TODO:founder-name', role: 'Founder', photo: 'TODO:founder-photo', note: 'TODO:founder-note' },
  show: { prices: false, trial: false, stories: false, chatIsDemo: false,
          industries: true,                    // the five pages at /for/<trade>/ (Task 18)
          trust: { gstInvoice: false, supportHours: false, dataLocation: false, madeInIndia: false } },
  // Printed on the Privacy page (the first two) and the Terms page (the last).
  legal: { countingTool: 'Microsoft Clarity', webHost: 'Vercel',
           governingLaw: 'the laws of India, and the courts in Surat, Gujarat, decide any dispute' },
  legalReviewed: false,                        // true only after the lawyer has read Privacy and Terms; hides their draft box
  trialUrl: 'https://my.naradwa.com/',         // used only when show.trial is on
  analytics: { provider: 'clarity', clarityId: 'TODO:clarity-id' }, // the project ID from clarity.microsoft.com; runs without cookies
};
