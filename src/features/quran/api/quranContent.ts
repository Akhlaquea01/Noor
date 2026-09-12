import type { QuranMeta, ArabicVerse, TranslationVerse, TransliterationVerse, CombinedVerse, TranslationId } from '../types'

// Maps a translation preference to its output folder from build-content.mjs
// (public/data/quran/translation-{en,ur}/) — keep in sync with that script.
const TRANSLATION_FOLDER: Record<TranslationId, string> = {
  'en-sahih': 'translation-en',
  'ur-maududi': 'translation-ur',
}

// All of these hit /data/quran/**, which is precached by the service worker
// (see vite.config.ts globPatterns + src/sw/sw.ts) — these fetches work
// fully offline after first install, no network required.
let metaPromise: Promise<QuranMeta> | null = null

export function getQuranMeta(): Promise<QuranMeta> {
  if (!metaPromise) {
    metaPromise = fetch('/data/quran/meta.json').then((r) => r.json())
  }
  return metaPromise
}

function pad3(n: number): string {
  return String(n).padStart(3, '0')
}

export async function getSurahVerses(
  surahNumber: number,
  translationId: TranslationId = 'en-sahih'
): Promise<CombinedVerse[]> {
  const file = pad3(surahNumber)
  const translationFolder = TRANSLATION_FOLDER[translationId]
  const [arabic, translation, transliteration] = await Promise.all([
    fetch(`/data/quran/arabic/${file}.json`).then((r) => r.json() as Promise<ArabicVerse[]>),
    fetch(`/data/quran/${translationFolder}/${file}.json`).then((r) => r.json() as Promise<TranslationVerse[]>),
    fetch(`/data/quran/transliteration/${file}.json`).then((r) => r.json() as Promise<TransliterationVerse[]>),
  ])

  return arabic.map((v, i) => ({
    ayah: v.ayah,
    text: v.text,
    translation: translation[i].translation,
    transliteration: transliteration[i].transliteration,
  }))
}
