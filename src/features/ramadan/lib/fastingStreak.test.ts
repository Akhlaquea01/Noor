import { describe, it, expect, beforeEach } from 'vitest'
import { advanceFastingStreak } from './fastingStreak'
import { fastingStreakRepo } from '../../../shared/db/repositories'
import { DEFAULT_FASTING_STREAK } from '../../../shared/db/types'

// Mirrors prayer-tracker/lib/prayerStreak.test.ts — same algorithm, same
// cases, since advanceFastingStreak is a deliberate copy of that logic.
describe('advanceFastingStreak', () => {
  beforeEach(async () => {
    await fastingStreakRepo.set(DEFAULT_FASTING_STREAK)
  })

  it('starts a streak at 1 for the first fasted day', async () => {
    const result = await advanceFastingStreak('2026-03-10')
    expect(result.currentStreakCount).toBe(1)
    expect(result.longestStreak).toBe(1)
    expect(result.streakLastDate).toBe('2026-03-10')
  })

  it('is a no-op when marking the same day twice', async () => {
    await advanceFastingStreak('2026-03-10')
    const result = await advanceFastingStreak('2026-03-10')
    expect(result.currentStreakCount).toBe(1)
  })

  it('increments when the fasted day is immediately after the streak anchor', async () => {
    await advanceFastingStreak('2026-03-10')
    const result = await advanceFastingStreak('2026-03-11')
    expect(result.currentStreakCount).toBe(2)
    expect(result.longestStreak).toBe(2)
    expect(result.streakLastDate).toBe('2026-03-11')
  })

  it('resets to 1 after a missed day, but keeps the prior longestStreak', async () => {
    await advanceFastingStreak('2026-03-10')
    await advanceFastingStreak('2026-03-11')
    // 2026-03-12 skipped
    const result = await advanceFastingStreak('2026-03-13')
    expect(result.currentStreakCount).toBe(1)
    expect(result.longestStreak).toBe(2)
    expect(result.streakLastDate).toBe('2026-03-13')
  })

  it('leaves the streak untouched when retroactively marking a day before the current anchor', async () => {
    await advanceFastingStreak('2026-03-10')
    await advanceFastingStreak('2026-03-11')
    const result = await advanceFastingStreak('2026-03-05')
    expect(result.currentStreakCount).toBe(2)
    expect(result.streakLastDate).toBe('2026-03-11')
  })
})
