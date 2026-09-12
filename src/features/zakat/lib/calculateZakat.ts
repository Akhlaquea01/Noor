// Standard nisab thresholds (87.48g gold / 612.36g silver) and the 2.5%
// zakat rate on wealth held a full lunar year — these two figures are not
// in dispute across schools of thought. What IS a genuine judgment call,
// left to the caller/user rather than hardcoded here, is which of the two
// nisab bases to use: silver gives a lower (more inclusive) threshold and
// is commonly recommended for calculators covering mixed cash/gold/silver
// wealth, but gold is the more traditional default in many others.
const GOLD_NISAB_GRAMS = 87.48
const SILVER_NISAB_GRAMS = 612.36
const ZAKAT_RATE = 0.025

export interface ZakatCalculationInput {
  cashOnHand: number
  goldGrams: number
  silverGrams: number
  businessAssets: number
  debts: number
  nisabBasis: 'gold' | 'silver'
  goldPriceUSD: number | null
  silverPriceUSD: number | null
}

export interface ZakatCalculationResult {
  zakatableWealth: number
  // null when the relevant metal's price isn't known yet (no live fetch,
  // no manual entry) — there's no sensible nisab value to compare against.
  nisabValueUSD: number | null
  meetsNisab: boolean
  dueAmount: number
}

export function calculateZakat(input: ZakatCalculationInput): ZakatCalculationResult {
  const goldValue = input.goldGrams * (input.goldPriceUSD ?? 0)
  const silverValue = input.silverGrams * (input.silverPriceUSD ?? 0)
  const zakatableWealth = input.cashOnHand + goldValue + silverValue + input.businessAssets - input.debts

  const nisabPricePerGram = input.nisabBasis === 'gold' ? input.goldPriceUSD : input.silverPriceUSD
  const nisabGrams = input.nisabBasis === 'gold' ? GOLD_NISAB_GRAMS : SILVER_NISAB_GRAMS
  const nisabValueUSD = nisabPricePerGram !== null ? nisabGrams * nisabPricePerGram : null

  const meetsNisab = nisabValueUSD !== null && zakatableWealth >= nisabValueUSD
  const dueAmount = meetsNisab ? zakatableWealth * ZAKAT_RATE : 0

  return { zakatableWealth, nisabValueUSD, meetsNisab, dueAmount }
}
