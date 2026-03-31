export interface StrokePath {
  d: string
  startX: number
  startY: number
}

export interface LetterCard {
  id: string
  display: string
  case: 'upper' | 'lower'
  name: string
  order: number
  strokeCount: number
  strokePaths: StrokePath[]
}

export interface CardState {
  cardId: string
  easeFactor: number
  interval: number
  repetitions: number
  dueDate: number
  lastReviewed: number | null
}

export interface ProfileStore {
  version: 1
  settings: {
    sessionSize: number
  }
  cards: Record<string, CardState>
}

export type ProfileId = 'lidia' | 'nerea'

export type AppScreen =
  | { screen: 'profiles' }
  | { screen: 'study'; profileId: ProfileId }
  | { screen: 'session-end'; profileId: ProfileId; passed: number; total: number }
  | { screen: 'progress'; profileId: ProfileId }
  | { screen: 'settings' }
