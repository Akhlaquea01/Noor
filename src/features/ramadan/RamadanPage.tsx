import { useCallback, useEffect, useState } from 'react'
import { Flame } from 'lucide-react'
import umalqura from '@umalqura/core'
import { GlassCard } from '../../shared/ui/GlassCard'
import { useLocation } from '../../shared/hooks/useLocation'
import { usePreferencesStore } from '../../shared/state/preferencesStore'
import { useFastingStreakStore } from '../../shared/state/fastingStreakStore'
import { calculatePrayerTimes } from '../prayer-times/lib/calculatePrayerTimes'
import { formatPrayerTime } from '../prayer-times/lib/formatPrayerTime'
import { formatCountdown } from '../prayer-times/hooks/useNextPrayer'
import { fastingLogRepo } from '../../shared/db/repositories'
import { localDateKey } from '../../shared/lib/dateKey'
import { getRamadanRange } from './lib/ramadanRange'
import { FastingDayChecklist } from './FastingDayChecklist'
import './RamadanPage.css'

function addDays(date: Date, days: number): Date {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

function daysBetween(start: Date, end: Date): Date[] {
  const days: Date[] = []
  let cursor = new Date(start)
  while (cursor <= end) {
    days.push(cursor)
    cursor = addDays(cursor, 1)
  }
  return days
}

export function RamadanPage() {
  const { location, loading: locationLoading, error: locationError } = useLocation()
  const { calculationMethod, madhab, streakEnabled, locationMode, manualLocation } = usePreferencesStore(
    (s) => s.preferences
  )
  const utcOffsetHours = locationMode === 'manual' ? (manualLocation?.utcOffsetHours ?? null) : null
  const streak = useFastingStreakStore((s) => s.streak)
  const [now, setNow] = useState(() => new Date())
  const [selectedDate, setSelectedDate] = useState(() => new Date())
  const [fastedDays, setFastedDays] = useState<Set<string>>(new Set())

  useEffect(() => {
    const interval = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(interval)
  }, [])

  const range = getRamadanRange(now)
  const days = daysBetween(range.start, range.end)
  const todayKey = localDateKey(now)

  // Same bulk-fetch-and-group-client-side approach as HijriCalendarPage's
  // loadCompletion — the whole dataset is small and fully local.
  const loadFastedDays = useCallback(() => {
    void fastingLogRepo.list().then((records) => {
      setFastedDays(new Set(records.map((r) => r.dateKey)))
    })
  }, [])

  useEffect(() => {
    loadFastedDays()
  }, [loadFastedDays])

  const todayTimes = location ? calculatePrayerTimes(location, now, calculationMethod, madhab) : null
  let sehriIftarLabel: string | null = null
  if (todayTimes) {
    if (now < todayTimes.fajr) {
      sehriIftarLabel = `Sehri ends in ${formatCountdown(todayTimes.fajr, now)}`
    } else if (now < todayTimes.maghrib) {
      sehriIftarLabel = `Iftar in ${formatCountdown(todayTimes.maghrib, now)}`
    } else {
      sehriIftarLabel = "Today's Iftar has passed"
    }
  }

  return (
    <section className="ramadan-page">
      <h1>Ramadan {range.hijriYear} AH</h1>

      <GlassCard hero className="ramadan-page__countdown">
        <div className="ramadan-page__panel-label">
          <span>{todayKey >= localDateKey(range.start) && todayKey <= localDateKey(range.end) ? 'Today' : 'Upcoming'}</span>
        </div>
        {todayTimes ? (
          <>
            <strong className="ramadan-page__countdown-label">{sehriIftarLabel}</strong>
            <p className="ramadan-page__countdown-times">
              Sehri ends {formatPrayerTime(todayTimes.fajr, utcOffsetHours)} · Iftar{' '}
              {formatPrayerTime(todayTimes.maghrib, utcOffsetHours)}
            </p>
          </>
        ) : (
          <p className="ramadan-page__countdown-times">
            {locationLoading ? 'Getting location…' : (locationError ?? 'Set your location to see Sehri/Iftar times')}
          </p>
        )}
      </GlassCard>

      {streakEnabled && streak.currentStreakCount > 0 && (
        <GlassCard glow="gold" className="ramadan-page__streak-card">
          <Flame size={18} aria-hidden="true" className="ramadan-page__streak-icon" />
          <span>
            Fasting streak &mdash; <strong>{streak.currentStreakCount}-day</strong> streak
          </span>
        </GlassCard>
      )}

      <div className="ramadan-page__grid">
        {days.map((day) => {
          const dateKey = localDateKey(day)
          const isToday = dateKey === todayKey
          const isSelected = dateKey === localDateKey(selectedDate)
          const isFasted = fastedDays.has(dateKey)
          const hijri = umalqura(day)
          return (
            <button
              key={dateKey}
              type="button"
              onClick={() => setSelectedDate(day)}
              aria-pressed={isSelected}
              aria-label={`Ramadan day ${hijri.hd}, ${isFasted ? 'fasted' : 'not marked'}`}
              className={[
                'ramadan-page__cell',
                isToday && 'ramadan-page__cell--today',
                isSelected && 'ramadan-page__cell--selected',
                isFasted && 'ramadan-page__cell--fasted',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              {hijri.hd}
              {isFasted && <span className="ramadan-page__cell-dot" />}
            </button>
          )
        })}
      </div>

      <FastingDayChecklist date={selectedDate} onChange={loadFastedDays} />
    </section>
  )
}
