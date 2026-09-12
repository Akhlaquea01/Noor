import { describe, it, expect } from 'vitest'
import { getRamadanRange } from './ramadanRange'

// Reference values confirmed against @umalqura/core directly: Ramadan 1447 AH
// runs 2026-02-17 to 2026-03-18; Ramadan 1448 AH runs 2027-02-07 to
// 2027-03-07.
describe('getRamadanRange', () => {
  it('resolves to the upcoming Ramadan when today is before it starts', () => {
    const range = getRamadanRange(new Date('2026-01-01T12:00:00Z'))
    expect(range.hijriYear).toBe(1447)
    expect(range.start.toISOString().slice(0, 10)).toBe('2026-02-17')
    expect(range.end.toISOString().slice(0, 10)).toBe('2026-03-18')
  })

  // The critical rollover case: being mid-fast must not roll forward to next
  // year just because the start date has already passed.
  it('stays on the current Ramadan when today falls in the middle of it', () => {
    const range = getRamadanRange(new Date('2026-03-01T12:00:00Z'))
    expect(range.hijriYear).toBe(1447)
  })

  it('stays on the current Ramadan on its very last day', () => {
    const range = getRamadanRange(new Date('2026-03-18T12:00:00Z'))
    expect(range.hijriYear).toBe(1447)
  })

  it('rolls forward to next year the day immediately after Ramadan ends', () => {
    const range = getRamadanRange(new Date('2026-03-19T12:00:00Z'))
    expect(range.hijriYear).toBe(1448)
    expect(range.start.toISOString().slice(0, 10)).toBe('2027-02-07')
  })
})
