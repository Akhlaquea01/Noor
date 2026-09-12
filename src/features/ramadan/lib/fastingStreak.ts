import { fastingStreakRepo } from '../../../shared/db/repositories'
import { useFastingStreakStore } from '../../../shared/state/fastingStreakStore'
import type { FastingStreakRecord } from '../../../shared/db/types'

function isDayImmediatelyBefore(earlierKey: string, laterKey: string): boolean {
  const [y, m, d] = earlierKey.split('-').map(Number)
  const next = new Date(y, m - 1, d + 1)
  const nextKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`
  return nextKey === laterKey
}

// Identical algorithm to advancePrayerStreak (see
// src/features/prayer-tracker/lib/prayerStreak.ts) — same-day no-op,
// day-immediately-before increments, any bigger gap resets to 1 — judged
// relative to `dateKey` itself (not wall-clock) since fasts, like prayers,
// can be logged retroactively for a past day.
export async function advanceFastingStreak(dateKey: string): Promise<FastingStreakRecord> {
  const current = await fastingStreakRepo.get()
  if (current.streakLastDate === dateKey) return current
  if (current.streakLastDate && current.streakLastDate > dateKey) return current

  const currentStreakCount =
    current.streakLastDate && isDayImmediatelyBefore(current.streakLastDate, dateKey)
      ? current.currentStreakCount + 1
      : 1
  const longestStreak = Math.max(current.longestStreak, currentStreakCount)
  const next: FastingStreakRecord = { currentStreakCount, longestStreak, streakLastDate: dateKey }
  await fastingStreakRepo.set(next)
  useFastingStreakStore.getState().setStreak(next)
  return next
}
