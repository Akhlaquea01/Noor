// Every synced-eligible record carries this envelope so a future Sync Mode
// can push/merge changes without restructuring existing stores. Local Mode
// only ever reads/writes localId + updatedAt; the rest stay unused until a
// cloud backend exists.
export interface SyncMeta {
  localId: string
  remoteId?: string
  updatedAt: number
  dirty: boolean
  deleted?: boolean
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'system'
  language: string
  fontScale: number
  highContrast: boolean
  reducedMotion: boolean
  calculationMethod: string
  madhab: 'shafi' | 'hanafi'
  locationMode: 'gps' | 'manual'
  // utcOffsetHours is required for manual mode: without it, prayer times
  // would display in the device's ambient timezone rather than the
  // manually-entered location's — silently wrong whenever they differ (e.g.
  // checking times for family in another country). GPS mode has no such
  // field because a device's own timezone and its GPS location are, in
  // virtually every real case, already consistent.
  manualLocation?: { lat: number; lng: number; city?: string; utcOffsetHours?: number }
  streakEnabled: boolean
  dailyGoal: { type: 'pages' | 'juz'; amount: number }
  distanceUnit: 'km' | 'mi'
  // Controls the Quran reader's audio player: whether downloaded recitation
  // starts playing as soon as a surah with audio opens, and whether it
  // continues into the next surah's audio automatically when one finishes.
  autoplayAudio: boolean
  // Plays a short synthesized chime alongside prayer/daily reminder
  // notifications. Defaults on — unlike autoplayAudio (a longer recitation
  // a user might not expect), this only plays for a notification category
  // the user has already explicitly enabled.
  notificationSound: boolean
  // Inlined literal union (not imported from features/quran/types) to match
  // this file's existing convention of not depending on feature code — see
  // madhab/calculationMethod above.
  translationId: 'en-sahih' | 'ur-maududi'
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  theme: 'system',
  language: 'en',
  fontScale: 1,
  highContrast: false,
  reducedMotion: false,
  calculationMethod: 'MuslimWorldLeague',
  madhab: 'shafi',
  locationMode: 'gps',
  streakEnabled: true,
  dailyGoal: { type: 'pages', amount: 1 },
  distanceUnit: 'km',
  autoplayAudio: false,
  notificationSound: true,
  translationId: 'en-sahih',
}

export interface QuranProgressRecord {
  lastSurah: number | null
  lastAyah: number | null
  lastReadAt: number | null
  completedJuz: number[]
  totalAyahsRead: number
  currentStreakCount: number
  longestStreak: number
  streakLastDate: string | null
}

export const DEFAULT_QURAN_PROGRESS: QuranProgressRecord = {
  lastSurah: null,
  lastAyah: null,
  lastReadAt: null,
  completedJuz: [],
  totalAyahsRead: 0,
  currentStreakCount: 0,
  longestStreak: 0,
  streakLastDate: null,
}

export interface ReadingSession {
  id?: number
  surah: number
  ayahStart: number
  ayahEnd: number
  startedAt: number
  endedAt: number
  durationSec: number
}

export type ContentType = 'ayah' | 'dua' | 'article' | 'story'

export interface Bookmark extends SyncMeta {
  contentType: ContentType
  surah?: number
  ayah?: number
  duaId?: string
  articleId?: string
  note?: string
  createdAt: number
}

export interface Favorite extends SyncMeta {
  contentType: 'ayah' | 'dua' | 'surah' | 'article' | 'story'
  refId: string
  createdAt: number
}

export type LearningCategory = 'wudu' | 'salah' | 'dua' | 'kalima'
export type LearningStage = 'not_started' | 'learning' | 'practicing' | 'memorized'

export interface LearningProgressRecord extends SyncMeta {
  category: LearningCategory
  itemId: string
  stage: LearningStage
  stageUpdatedAt: number
  practiceCount: number
}

// A simple done/not-done checklist — distinct from LearningProgress's
// four-stage memorization flow. This tracks whether a real-world action
// (e.g. "throw the Jamarat pebbles today") has actually been performed
// during the trip, not how well a text has been memorized beforehand.
export type PilgrimageSection = 'prepare' | 'umrah' | 'hajj'

export interface PilgrimageProgressRecord extends SyncMeta {
  section: PilgrimageSection
  stepId: string
  done: boolean
  doneAt: number | null
}

// Only "prayed" is ever persisted — a record existing at all means the user
// confirmed it. "Missed" and "pending" are derived at render time from
// prayer times + record presence (see features/prayer-tracker/lib/
// derivePrayerStatus.ts), so un-marking a prayer deletes its record rather
// than storing a false/missed value.
export interface PrayerLogRecord extends SyncMeta {
  dateKey: string
  prayerName: PrayerName
  prayedAt: number
}

export interface PrayerStreakRecord {
  currentStreakCount: number
  longestStreak: number
  streakLastDate: string | null
}

export const DEFAULT_PRAYER_STREAK: PrayerStreakRecord = {
  currentStreakCount: 0,
  longestStreak: 0,
  streakLastDate: null,
}

// A record existing at all means the day's fast was confirmed — same
// presence-means-done convention as PrayerLogRecord above, and for the same
// reason (un-marking deletes the record rather than storing false).
export interface FastingLogRecord extends SyncMeta {
  dateKey: string
  fastedAt: number
}

export interface FastingStreakRecord {
  currentStreakCount: number
  longestStreak: number
  streakLastDate: string | null
}

export const DEFAULT_FASTING_STREAK: FastingStreakRecord = {
  currentStreakCount: 0,
  longestStreak: 0,
  streakLastDate: null,
}

// Not a SyncMeta record — a single per-device snapshot of the calculator's
// last-entered values, not a syncable user-content item. gold/silverPriceUSD
// are a single editable value each: a live fetch fills them in, and the
// user can freely overwrite either by hand afterward — there's no separate
// "manual override" field, since a plain editable number already covers
// both origins. priceFetchedAt only tracks the last successful live fetch,
// for the "as of <time>" label; it's not invalidated by a hand-edit.
export interface ZakatInputs {
  cashOnHand: number
  goldGrams: number
  silverGrams: number
  businessAssets: number
  debts: number
  nisabBasis: 'gold' | 'silver'
  goldPriceUSD: number | null
  silverPriceUSD: number | null
  priceFetchedAt: number | null
}

export const DEFAULT_ZAKAT_INPUTS: ZakatInputs = {
  cashOnHand: 0,
  goldGrams: 0,
  silverGrams: 0,
  businessAssets: 0,
  debts: 0,
  nisabBasis: 'silver',
  goldPriceUSD: null,
  silverPriceUSD: null,
  priceFetchedAt: null,
}

export type DownloadContentType = 'quran-audio' | 'dhikr-audio'
export type DownloadStatus = 'queued' | 'downloading' | 'complete' | 'error' | 'stale'

export interface DownloadRecord extends SyncMeta {
  contentType: DownloadContentType
  scope: 'surah' | 'juz' | 'full' | 'category'
  scopeId: string
  reciterId?: string
  sizeBytes: number
  status: DownloadStatus
  progressPct: number
  cacheStorageKey: string
  downloadedAt: number | null
  version: string
}

export type ReminderKind = 'prayer' | 'daily' | 'prayer-log'
export type PrayerName = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'
// 'afternoon' was dropped: it only ever meant "Salah & Dhikr reminder",
// which duplicated the Asr toggle already in the Prayer Notifications
// section — a distinct time-of-day daily reminder wasn't adding anything.
export type DailyReminderCategory = 'morning' | 'evening' | 'night'

export interface ReminderRecord extends SyncMeta {
  kind: ReminderKind
  prayerName?: PrayerName
  dailyCategory?: DailyReminderCategory
  enabled: boolean
  offsetMinutes: number
  lastFiredAt: number | null
}

export interface NotificationSettings {
  permissionStatusCache: NotificationPermission | 'unsupported'
  capabilitySnapshot: unknown | null
  masterEnabled: boolean
}

export const DEFAULT_NOTIFICATION_SETTINGS: NotificationSettings = {
  permissionStatusCache: 'default',
  capabilitySnapshot: null,
  masterEnabled: true,
}

export interface TasbihSession {
  id?: number
  dhikrText: string
  targetCount: number
  count: number
  startedAt: number
  endedAt: number | null
  completed: boolean
}

export interface QiblaCache {
  lastComputedBearing: number | null
  lastLocation: { lat: number; lng: number } | null
  computedAt: number | null
}

export const DEFAULT_QIBLA_CACHE: QiblaCache = {
  lastComputedBearing: null,
  lastLocation: null,
  computedAt: null,
}

export interface AppMeta {
  schemaVersion: number
  contentVersion: string
  installId: string
}

export interface ArticleProgress {
  articleId: string
  lastReadAt: number
  readComplete: boolean
}
