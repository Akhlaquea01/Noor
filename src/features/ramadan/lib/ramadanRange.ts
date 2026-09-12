import umalqura from '@umalqura/core'

const RAMADAN_HIJRI_MONTH = 9

export interface RamadanRange {
  start: Date
  end: Date
  hijriYear: number
}

function ramadanOf(hijriYear: number): RamadanRange {
  const days = umalqura.$.getDaysInMonth(hijriYear, RAMADAN_HIJRI_MONTH)
  return {
    start: umalqura.$.toDate(hijriYear, RAMADAN_HIJRI_MONTH, 1),
    end: umalqura.$.toDate(hijriYear, RAMADAN_HIJRI_MONTH, days),
    hijriYear,
  }
}

// Resolves "the Ramadan that matters right now": the current one if today
// falls inside it (or before it), otherwise next Hijri year's. Checked
// against `end`, not `start` — being mid-Ramadan must still resolve to the
// current one, not roll forward just because its start date has passed.
export function getRamadanRange(referenceDate: Date = new Date()): RamadanRange {
  const { hy } = umalqura.$.gregorianToHijri(referenceDate)
  const thisYear = ramadanOf(hy)
  if (thisYear.end >= referenceDate) return thisYear
  return ramadanOf(hy + 1)
}
