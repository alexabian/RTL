import type { ProfileId, ProfileStore, CardState } from '../types'
import { LETTERS } from '../data/letters'
import { createCardState, isDue } from './srs'

const STORAGE_KEY: Record<ProfileId, string> = {
  lidia: 'rtk-alpha-lidia',
  nerea: 'rtk-alpha-nerea',
}

function defaultStore(): ProfileStore {
  return {
    version: 1,
    settings: { sessionSize: 10 },
    cards: {},
  }
}

export function loadProfile(id: ProfileId): ProfileStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY[id])
    if (!raw) return defaultStore()
    return JSON.parse(raw) as ProfileStore
  } catch {
    return defaultStore()
  }
}

export function saveProfile(id: ProfileId, store: ProfileStore): void {
  localStorage.setItem(STORAGE_KEY[id], JSON.stringify(store))
}

export function getCardState(store: ProfileStore, cardId: string): CardState {
  return store.cards[cardId] ?? createCardState(cardId)
}

export function updateCard(store: ProfileStore, state: CardState): ProfileStore {
  return {
    ...store,
    cards: { ...store.cards, [state.cardId]: state },
  }
}

export function getDueCards(store: ProfileStore, sessionSize: number): string[] {
  const due: string[] = []
  for (const letter of LETTERS) {
    if (due.length >= sessionSize) break
    const state = getCardState(store, letter.id)
    if (isDue(state)) due.push(letter.id)
  }
  return due
}

export function exportProfile(id: ProfileId): void {
  const store = loadProfile(id)
  const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `rtl-progress-${id}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export function importProfile(id: ProfileId, json: string): void {
  const store = JSON.parse(json) as ProfileStore
  saveProfile(id, store)
}

export function resetProfile(id: ProfileId): void {
  localStorage.removeItem(STORAGE_KEY[id])
}
