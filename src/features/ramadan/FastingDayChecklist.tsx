import { Check, X } from 'lucide-react'
import { GlassCard } from '../../shared/ui/GlassCard'
import { useFastingDay } from './hooks/useFastingDay'
import { formatPrayerTime } from '../prayer-times/lib/formatPrayerTime'
import './FastingDayChecklist.css'

const dateFormatter = new Intl.DateTimeFormat('en', { weekday: 'long', day: 'numeric', month: 'long' })

interface FastingDayChecklistProps {
  date: Date
  // Lets the parent (the Ramadan calendar grid) refresh its month-completion
  // overlay immediately after a toggle, instead of only on next mount.
  onChange?: () => void
}

export function FastingDayChecklist({ date, onChange }: FastingDayChecklistProps) {
  const { times, fasted, locationLoading, locationError, utcOffsetHours, toggle } = useFastingDay(date)

  return (
    <GlassCard className="fasting-day-checklist">
      <div className="fasting-day-checklist__header">
        <h2>{dateFormatter.format(date)}</h2>
      </div>

      {!times && (
        <p className="fasting-day-checklist__note">
          {locationLoading ? 'Getting location…' : (locationError ?? 'Set your location to see Sehri/Iftar times')}
        </p>
      )}

      {times && (
        <button
          type="button"
          className={`fasting-day-checklist__row${fasted ? ' fasting-day-checklist__row--fasted' : ''}`}
          onClick={() => {
            void toggle().then(() => onChange?.())
          }}
        >
          <span className="fasting-day-checklist__status-icon">
            {fasted ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}
          </span>
          <span className="fasting-day-checklist__row-label">
            <strong>Sehri ends {formatPrayerTime(times.fajr, utcOffsetHours)}</strong>
            <small>Iftar at {formatPrayerTime(times.maghrib, utcOffsetHours)}</small>
          </span>
          <span className="fasting-day-checklist__row-status">{fasted ? 'Fasted' : 'Mark as fasted'}</span>
        </button>
      )}
    </GlassCard>
  )
}
