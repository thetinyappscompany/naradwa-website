// The one place the site takes its prices from: the founder's price sheet of 2026-12-30
// (docs/pm/PRICING.md in the app's repository). Every page that shows a price reads it here.
export const PRICE = {
  firstNumber: 2499,
  extraNumber: 1999,
  storagePerNumberGb: 10,
  extraStorage: { gb: 10, monthly: 400 },
  /** A yearly plan pays for this many months and gets twelve. */
  yearlyMonths: 10,
  /** Above this, the price is agreed on WhatsApp. */
  maxNumbers: 10,
  offer: { months: 3, numbers: 5, storageGb: 20, priceHeldYears: 1 },
} as const;

/** "Rs 1,04,950": amounts are always written with Rs and Indian commas. */
export const rs = (n: number): string => `Rs ${n.toLocaleString('en-IN')}`;

/** The price of n numbers, a month or a year. */
export function priceFor(numbers: number, yearly = false): number {
  if (!Number.isInteger(numbers) || numbers < 1 || numbers > PRICE.maxNumbers) {
    throw new RangeError(`No listed price for ${numbers} numbers`);
  }
  const month = PRICE.firstNumber + (numbers - 1) * PRICE.extraNumber;
  return yearly ? month * PRICE.yearlyMonths : month;
}

/** The first WhatsApp message for what the visitor picked. */
export const priceMessage = (numbers: number, yearly: boolean): string =>
  `Hi, I'd like to know more about NaradWa. We have ${numbers} WhatsApp ${numbers === 1 ? 'number' : 'numbers'} and would pay ${yearly ? 'yearly' : 'monthly'}. (Pricing)`;
