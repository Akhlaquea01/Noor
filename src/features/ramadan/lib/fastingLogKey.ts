// One fast per day (unlike prayerLogKey, which needs a per-prayer suffix),
// so the dateKey alone is already a unique store key.
export function fastingLogKey(dateKey: string): string {
  return dateKey
}
