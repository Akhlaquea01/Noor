import { useEffect } from 'react'
import { RouterProvider } from 'react-router-dom'
import { router } from './app/router'
import { usePreferencesStore } from './shared/state/preferencesStore'
import { useQuranProgressStore } from './shared/state/quranProgressStore'
import { usePrayerStreakStore } from './shared/state/prayerStreakStore'
import { useFastingStreakStore } from './shared/state/fastingStreakStore'
import { useApplyPreferences } from './shared/hooks/useApplyPreferences'
import { useNotificationScheduler } from './features/notifications/hooks/useNotificationScheduler'
import { appMetaRepo } from './shared/db/repositories'

function App() {
  useApplyPreferences()
  useNotificationScheduler()

  useEffect(() => {
    void usePreferencesStore.getState().hydrate()
    void useQuranProgressStore.getState().hydrate()
    void usePrayerStreakStore.getState().hydrate()
    void useFastingStreakStore.getState().hydrate()
    void appMetaRepo.ensureInitialized()
  }, [])

  return <RouterProvider router={router} />
}

export default App
