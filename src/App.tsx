import { useState } from 'react'
import type { AppScreen, ProfileId } from './types'
import ProfileSelector from './components/ProfileSelector/ProfileSelector'
import StudySession from './components/StudySession/StudySession'
import SessionEnd from './components/SessionEnd/SessionEnd'
import ProgressView from './components/ProgressView/ProgressView'
import ParentSettings from './components/ParentSettings/ParentSettings'

export default function App() {
  const [screen, setScreen] = useState<AppScreen>({ screen: 'profiles' })

  function goToStudy(profileId: ProfileId) {
    setScreen({ screen: 'study', profileId })
  }

  function goToSessionEnd(profileId: ProfileId, passed: number, total: number) {
    setScreen({ screen: 'session-end', profileId, passed, total })
  }

  function goToProgress(profileId: ProfileId) {
    setScreen({ screen: 'progress', profileId })
  }

  function goToSettings() {
    setScreen({ screen: 'settings' })
  }

  function goToProfiles() {
    setScreen({ screen: 'profiles' })
  }

  switch (screen.screen) {
    case 'profiles':
      return (
        <ProfileSelector
          onSelectProfile={goToStudy}
          onSettings={goToSettings}
          onProgress={goToProgress}
        />
      )
    case 'study':
      return (
        <StudySession
          profileId={screen.profileId}
          onSessionEnd={(passed, total) => goToSessionEnd(screen.profileId, passed, total)}
          onNoCards={() => goToSessionEnd(screen.profileId, 0, 0)}
          onHome={goToProfiles}
        />
      )
    case 'session-end':
      return (
        <SessionEnd
          profileId={screen.profileId}
          passed={screen.passed}
          total={screen.total}
          onBack={goToProfiles}
          onProgress={() => goToProgress(screen.profileId)}
        />
      )
    case 'progress':
      return (
        <ProgressView
          profileId={screen.profileId}
          onBack={goToProfiles}
        />
      )
    case 'settings':
      return (
        <ParentSettings
          onBack={goToProfiles}
        />
      )
  }
}
