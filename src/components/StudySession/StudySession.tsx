import { useState, useRef } from 'react'
import type { ProfileId } from '../../types'
import { LETTER_MAP } from '../../data/letters'
import { loadProfile, saveProfile, getDueCards, getCardState, updateCard } from '../../utils/storage'
import { applyReview } from '../../utils/srs'
import DrawingCanvas from '../DrawingCanvas/DrawingCanvas'
import HomeButton from '../HomeButton/HomeButton'
import styles from './StudySession.module.css'

interface Props {
  profileId: ProfileId
  onSessionEnd: (passed: number, total: number) => void
  onNoCards: () => void
  onHome: () => void
}

export default function StudySession({ profileId, onSessionEnd, onNoCards, onHome }: Props) {
  const storeRef = useRef(loadProfile(profileId))
  const store = storeRef.current
  const sessionSize = store.settings.sessionSize

  const [cardIds] = useState<string[]>(() => {
    const due = getDueCards(store, sessionSize)
    return due
  })

  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [animKey, setAnimKey] = useState(0)
  const passedRef = useRef(0)

  // No cards due → celebration
  if (cardIds.length === 0) {
    return (
      <div className={styles.celebration}>
        <HomeButton onClick={onHome} />
        <StarSvg />
        <p className={styles.celebrationText}>¡Todo al día!</p>
        <p className={styles.celebrationSub}>No hay letras pendientes hoy.</p>
        <button className={styles.backBtn} onClick={onNoCards}>Volver</button>
      </div>
    )
  }

  const cardId = cardIds[index]
  const card = LETTER_MAP.get(cardId)!

  function handleFirstStroke() {
    setHasDrawn(true)
  }

  function handleReveal() {
    setRevealed(true)
  }

  function handleAssess(quality: 1 | 4) {
    const currentStore = storeRef.current
    const state = getCardState(currentStore, cardId)
    const updated = applyReview(state, quality)
    const newStore = updateCard(currentStore, updated)
    storeRef.current = newStore
    saveProfile(profileId, newStore)

    if (quality === 4) passedRef.current += 1

    const next = index + 1
    if (next >= cardIds.length) {
      onSessionEnd(passedRef.current, cardIds.length)
    } else {
      setIndex(next)
      setRevealed(false)
      setHasDrawn(false)
      setAnimKey(k => k + 1)
    }
  }

  function handleReplay() {
    setAnimKey(k => k + 1)
    setHasDrawn(false)
    setRevealed(false)
  }

  return (
    <div className={styles.root}>
      <HomeButton onClick={onHome} />
      <p className={styles.letterName}>{card.name}</p>

      <div className={styles.canvasArea}>
        <DrawingCanvas
          card={card}
          showReference={revealed}
          onFirstStroke={handleFirstStroke}
          animKey={animKey}
          onReplayRequest={handleReplay}
        />
      </div>

      {hasDrawn && !revealed && (
        <button className={styles.revealBtn} onClick={handleReveal} aria-label="Ver letra">
          <EyeSvg />
        </button>
      )}

      {revealed && (
        <div className={styles.assessRow}>
          <button
            className={`${styles.assessBtn} ${styles.smileBtn}`}
            onClick={() => handleAssess(4)}
            aria-label="Lo sé"
          >
            <SmileSvg />
          </button>
          <button
            className={`${styles.assessBtn} ${styles.sadBtn}`}
            onClick={() => handleAssess(1)}
            aria-label="No lo sé"
          >
            <SadSvg />
          </button>
        </div>
      )}
    </div>
  )
}

function EyeSvg() {
  return (
    <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
      <ellipse cx="18" cy="18" rx="14" ry="9" stroke="white" strokeWidth="2.5"/>
      <circle cx="18" cy="18" r="4.5" fill="white"/>
      <circle cx="18" cy="18" r="2" fill="#5b8fa8"/>
    </svg>
  )
}

function SmileSvg() {
  return (
    <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
      <circle cx="30" cy="30" r="27" stroke="white" strokeWidth="3"/>
      <circle cx="21" cy="24" r="3" fill="white"/>
      <circle cx="39" cy="24" r="3" fill="white"/>
      <path d="M 18 36 Q 30 46 42 36" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
    </svg>
  )
}

function SadSvg() {
  return (
    <svg width="60" height="60" viewBox="0 0 60 60" fill="none">
      <circle cx="30" cy="30" r="27" stroke="white" strokeWidth="3"/>
      <circle cx="21" cy="24" r="3" fill="white"/>
      <circle cx="39" cy="24" r="3" fill="white"/>
      <path d="M 18 42 Q 30 32 42 42" stroke="white" strokeWidth="3" strokeLinecap="round" fill="none"/>
    </svg>
  )
}

function StarSvg() {
  return (
    <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
      <polygon
        points="60,10 72,44 108,44 80,66 90,100 60,78 30,100 40,66 12,44 48,44"
        fill="#c87941"
      />
    </svg>
  )
}

