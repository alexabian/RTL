import type { CardState } from '../types'

const MS_PER_DAY = 86_400_000

export function createCardState(cardId: string): CardState {
  return {
    cardId,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: Date.now(),
    lastReviewed: null,
  }
}

/** quality: 4 = pass (smiley), 1 = fail (sad) */
export function applyReview(state: CardState, quality: 1 | 4): CardState {
  const now = Date.now()
  let { easeFactor, interval, repetitions } = state

  if (quality >= 3) {
    if (repetitions === 0) interval = 1
    else if (repetitions === 1) interval = 6
    else interval = Math.round(interval * easeFactor)
    repetitions += 1
  } else {
    repetitions = 0
    interval = 1
  }

  easeFactor = Math.max(1.3, easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))

  return {
    ...state,
    easeFactor,
    interval,
    repetitions,
    dueDate: now + interval * MS_PER_DAY,
    lastReviewed: now,
  }
}

export function isMastered(state: CardState): boolean {
  return state.repetitions >= 3
}

export function isDue(state: CardState): boolean {
  return state.dueDate <= Date.now()
}
