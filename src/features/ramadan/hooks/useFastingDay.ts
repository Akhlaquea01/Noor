import { useCallback, useEffect, useState } from 'react'
import { useLocation } from '../../../shared/hooks/useLocation'
import { usePreferencesStore } from '../../../shared/state/preferencesStore'
import { calculatePrayerTimes } from '../../prayer-times/lib/calculatePrayerTimes'
import type { DailyPrayerTimes } from '../../prayer-times/lib/calculatePrayerTimes'
import { fastingLogRepo } from '../../../shared/db/repositories'
import { createSyncMeta } from '../../../shared/db/syncMeta'
import { localDateKey } from '../../../shared/lib/dateKey'
import { fastingLogKey } from '../lib/fastingLogKey'
import { advanceFastingStreak } from '../lib/fastingStreak'

interface UseFastingDayResult {
  dateKey: string
  // Sehri end ≈ fajr, Iftar = maghrib — the full DailyPrayerTimes is
  // returned (not just those two) so callers can label them consistently
  // with the rest of the app rather than this hook picking field names.
  times: DailyPrayerTimes | null
  fasted: boolean
  loaded: boolean
  locationLoading: boolean
  locationError: string | null
  utcOffsetHours: number | null
  toggle: () => Promise<void>
}

// Simpler than usePrayerDay's 3-state (prayed/missed/pending) derivation:
// a fast is a single yes/no per day, so there's no "missed" boundary to
// compute against the next day's Sehri — just whether today's record exists.
export function useFastingDay(date: Date): UseFastingDayResult {
  const dateKey = localDateKey(date)
  const { location, loading: locationLoading, error: locationError } = useLocation()
  const { calculationMethod, madhab, locationMode, manualLocation } = usePreferencesStore((s) => s.preferences)
  const utcOffsetHours = locationMode === 'manual' ? (manualLocation?.utcOffsetHours ?? null) : null

  const [times, setTimes] = useState<DailyPrayerTimes | null>(null)
  const [fasted, setFasted] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!location) return
    setTimes(calculatePrayerTimes(location, date, calculationMethod, madhab))
  }, [date, dateKey, location, calculationMethod, madhab])

  useEffect(() => {
    let cancelled = false
    setLoaded(false)
    void fastingLogRepo.get(fastingLogKey(dateKey)).then((record) => {
      if (cancelled) return
      setFasted(!!record)
      setLoaded(true)
    })
    return () => {
      cancelled = true
    }
  }, [dateKey])

  const toggle = useCallback(async () => {
    const key = fastingLogKey(dateKey)
    if (fasted) {
      await fastingLogRepo.remove(key)
      setFasted(false)
      return
    }
    await fastingLogRepo.put(key, { ...createSyncMeta(), dateKey, fastedAt: Date.now() })
    setFasted(true)
    await advanceFastingStreak(dateKey)
  }, [dateKey, fasted])

  return { dateKey, times, fasted, loaded, locationLoading, locationError, utcOffsetHours, toggle }
}
