import { describe, it, expect } from 'vitest'
import { calculateZakat } from './calculateZakat'

const base = {
  cashOnHand: 0,
  goldGrams: 0,
  silverGrams: 0,
  businessAssets: 0,
  debts: 0,
  nisabBasis: 'silver' as const,
  goldPriceUSD: null,
  silverPriceUSD: null,
}

describe('calculateZakat', () => {
  it('owes nothing below the nisab threshold', () => {
    const result = calculateZakat({ ...base, cashOnHand: 100, silverPriceUSD: 1 })
    // nisab = 612.36g * $1 = $612.36, wealth = $100 < nisab
    expect(result.meetsNisab).toBe(false)
    expect(result.dueAmount).toBe(0)
  })

  it('owes exactly 2.5% of wealth once at or above the nisab threshold', () => {
    const result = calculateZakat({ ...base, cashOnHand: 1000, silverPriceUSD: 1 })
    expect(result.meetsNisab).toBe(true)
    expect(result.dueAmount).toBeCloseTo(25, 5)
  })

  it('treats meeting nisab exactly (not just exceeding it) as zakatable', () => {
    const result = calculateZakat({ ...base, cashOnHand: 612.36, silverPriceUSD: 1 })
    expect(result.meetsNisab).toBe(true)
  })

  it('subtracts debts from zakatable wealth', () => {
    const result = calculateZakat({ ...base, cashOnHand: 1000, debts: 500, silverPriceUSD: 1 })
    expect(result.zakatableWealth).toBe(500)
    expect(result.meetsNisab).toBe(false)
  })

  it('values gold and silver holdings at their respective per-gram prices', () => {
    const result = calculateZakat({ ...base, goldGrams: 10, goldPriceUSD: 100, silverGrams: 20, silverPriceUSD: 2 })
    expect(result.zakatableWealth).toBe(10 * 100 + 20 * 2)
  })

  it('switches the nisab reference value with nisabBasis', () => {
    // silver nisab = 612.36 * $1 = $612.36; gold nisab = 87.48 * $20 = $1749.60
    const input = { ...base, cashOnHand: 1000, goldPriceUSD: 20, silverPriceUSD: 1 }
    const silverBased = calculateZakat({ ...input, nisabBasis: 'silver' })
    const goldBased = calculateZakat({ ...input, nisabBasis: 'gold' })
    expect(silverBased.nisabValueUSD).toBeCloseTo(612.36, 5)
    expect(goldBased.nisabValueUSD).toBeCloseTo(1749.6, 5)
    // Same wealth, different threshold -> can disagree on whether zakat is due.
    expect(silverBased.meetsNisab).toBe(true)
    expect(goldBased.meetsNisab).toBe(false)
  })

  it('reports no nisab value when the relevant metal price is unknown', () => {
    const result = calculateZakat({ ...base, cashOnHand: 1000, nisabBasis: 'gold', goldPriceUSD: null })
    expect(result.nisabValueUSD).toBeNull()
    expect(result.meetsNisab).toBe(false)
  })
})
