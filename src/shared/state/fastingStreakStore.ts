import { create } from 'zustand'
import { fastingStreakRepo } from '../db/repositories'
import { DEFAULT_FASTING_STREAK, type FastingStreakRecord } from '../db/types'

interface FastingStreakState {
  streak: FastingStreakRecord
  hydrated: boolean
  hydrate: () => Promise<void>
  setStreak: (streak: FastingStreakRecord) => void
}

// Reactive store, mirroring usePrayerStreakStore — so the Ramadan page's
// streak display updates immediately when a day is marked fasted, instead
// of racing a stale IndexedDB read.
export const useFastingStreakStore = create<FastingStreakState>((set) => ({
  streak: DEFAULT_FASTING_STREAK,
  hydrated: false,
  async hydrate() {
    const streak = await fastingStreakRepo.get()
    set({ streak, hydrated: true })
  },
  setStreak(streak) {
    set({ streak })
  },
}))
