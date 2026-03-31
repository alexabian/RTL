import { useState } from 'react'
import type { ProfileId, CardState } from '../../types'
import { LETTERS } from '../../data/letters'
import { loadProfile, exportProfile, resetProfile } from '../../utils/storage'
import { isMastered, isDue } from '../../utils/srs'
import styles from './ProgressView.module.css'

interface Props {
  profileId: ProfileId
  onBack: () => void
}

type Status = 'notStarted' | 'learning' | 'mastered' | 'overdue'

function getStatus(state: CardState | undefined): Status {
  if (!state || state.lastReviewed === null) return 'notStarted'
  if (isMastered(state)) return 'mastered'
  if (isDue(state)) return 'overdue'
  return 'learning'
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

export default function ProgressView({ profileId, onBack }: Props) {
  const [store, setStore] = useState(() => loadProfile(profileId))
  const [openCell, setOpenCell] = useState<string | null>(null)

  const upperLetters = LETTERS.filter(l => l.case === 'upper')
  const lowerLetters = LETTERS.filter(l => l.case === 'lower')

  function handleReset() {
    if (!window.confirm(`Reset all progress for ${profileId}?`)) return
    if (!window.confirm('Are you sure? This cannot be undone.')) return
    resetProfile(profileId)
    setStore(loadProfile(profileId))
  }

  function renderGrid(letters: typeof LETTERS) {
    return (
      <div className={styles.grid}>
        {letters.map(letter => {
          const state = store.cards[letter.id]
          const status = getStatus(state)
          const isOpen = openCell === letter.id

          return (
            <div
              key={letter.id}
              className={`${styles.cell} ${styles[status]}`}
              onClick={() => setOpenCell(isOpen ? null : letter.id)}
              role="button"
              tabIndex={0}
              aria-label={letter.display}
            >
              {letter.display}
              {isOpen && state && (
                <div className={styles.popover} onClick={e => e.stopPropagation()}>
                  <p><strong>{letter.display}</strong> — {letter.name}</p>
                  <p>Reps: <strong>{state.repetitions}</strong></p>
                  <p>Interval: <strong>{state.interval}d</strong></p>
                  <p>Due: <strong>{formatDate(state.dueDate)}</strong></p>
                  <p>EF: <strong>{state.easeFactor.toFixed(2)}</strong></p>
                </div>
              )}
              {isOpen && !state && (
                <div className={styles.popover} onClick={e => e.stopPropagation()}>
                  <p><strong>{letter.display}</strong> — {letter.name}</p>
                  <p>Not started</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className={styles.root} onClick={() => setOpenCell(null)}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={onBack} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M 13 4 L 7 10 L 13 16" stroke="#3a3228" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div>
          <div className={styles.appName}>RTL</div>
          <div className={styles.profileTitle}>
            Progress — {profileId.charAt(0).toUpperCase() + profileId.slice(1)}
          </div>
        </div>
      </div>

      <div className={styles.legend}>
        {([
          ['notStarted', '#faf7f2', 'Not started'],
          ['learning', '#dceaf2', 'Learning'],
          ['mastered', '#5b8fa8', 'Mastered'],
          ['overdue', '#f5dada', 'Overdue'],
        ] as const).map(([, colour, label]) => (
          <div key={label} className={styles.legendItem}>
            <div className={styles.legendDot} style={{ background: colour, border: '1.5px solid #d4c9b8' }} />
            {label}
          </div>
        ))}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>Uppercase</div>
        {renderGrid(upperLetters)}
      </div>

      <div className={styles.section}>
        <div className={styles.sectionLabel}>Lowercase</div>
        {renderGrid(lowerLetters)}
      </div>

      <div className={styles.actions}>
        <button className={styles.actionBtn} onClick={() => exportProfile(profileId)}>
          Export progress
        </button>
        <button className={`${styles.actionBtn} ${styles.dangerBtn}`} onClick={handleReset}>
          Reset profile
        </button>
      </div>
    </div>
  )
}
