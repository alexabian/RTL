import type { ProfileId, ProfileStore, CardState } from '../types'
import { LETTERS } from '../data/letters'
import { createCardState, isDue } from './srs'

const STORAGE_KEY: Record<ProfileId, string> = {
  lidia: 'rtk-alpha-lidia',
  nerea: 'rtk-alpha-nerea',
}

const DEFAULT_SESSION_SIZE = 10
const MIN_SESSION_SIZE = 3
const MAX_SESSION_SIZE = 20

function defaultStore(): ProfileStore {
  return {
    version: 1,
    settings: { sessionSize: DEFAULT_SESSION_SIZE },
    cards: {},
  }
}

function clampSessionSize(value: unknown): number {
  if (!Number.isFinite(value)) return DEFAULT_SESSION_SIZE
  return Math.max(MIN_SESSION_SIZE, Math.min(MAX_SESSION_SIZE, Math.round(value as number)))
}

function isValidCardState(value: unknown): value is CardState {
  if (!value || typeof value !== 'object') return false

  const card = value as Partial<CardState>
  return (
    typeof card.cardId === 'string' &&
    Number.isFinite(card.easeFactor) &&
    Number.isFinite(card.interval) &&
    Number.isFinite(card.repetitions) &&
    Number.isFinite(card.dueDate) &&
    (card.lastReviewed === null || Number.isFinite(card.lastReviewed))
  )
}

function normalizeProfileStore(value: unknown): ProfileStore {
  const fallback = defaultStore()

  if (!value || typeof value !== 'object') {
    return fallback
  }

  const parsed = value as Partial<ProfileStore>
  const rawCards = parsed.cards && typeof parsed.cards === 'object' ? parsed.cards : {}
  const cards = Object.fromEntries(
    Object.entries(rawCards).filter(([, card]) => isValidCardState(card)),
  ) as Record<string, CardState>

  return {
    version: 1,
    settings: {
      sessionSize: clampSessionSize(parsed.settings?.sessionSize),
    },
    cards,
  }
}

export function loadProfile(id: ProfileId): ProfileStore {
  try {
    const raw = localStorage.getItem(STORAGE_KEY[id])
    if (!raw) return defaultStore()
    return normalizeProfileStore(JSON.parse(raw))
  } catch {
    return defaultStore()
  }
}

export function saveProfile(id: ProfileId, store: ProfileStore): void {
  localStorage.setItem(STORAGE_KEY[id], JSON.stringify(normalizeProfileStore(store)))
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
  const store = normalizeProfileStore(JSON.parse(json))
  saveProfile(id, store)
}

export function resetProfile(id: ProfileId): void {
  localStorage.removeItem(STORAGE_KEY[id])
}
