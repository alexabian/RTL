import type { ProfileId } from '../../types'
import HomeButton from '../HomeButton/HomeButton'
import styles from './SessionEnd.module.css'

interface Props {
  profileId: ProfileId
  passed: number
  total: number
  onBack: () => void
  onProgress: () => void
}

export default function SessionEnd({ passed, total, onBack, onProgress }: Props) {
  const retry = total - passed

  const dots: JSX.Element[] = []
  for (let i = 0; i < passed; i++) {
    dots.push(<div key={`p${i}`} className={`${styles.dot} ${styles.dotPassed}`} />)
  }
  for (let i = 0; i < retry; i++) {
    dots.push(<div key={`r${i}`} className={`${styles.dot} ${styles.dotRetry}`} />)
  }

  return (
    <div className={styles.root}>
      <HomeButton onClick={onBack} />
      <div className={styles.star}>
        <svg width="140" height="140" viewBox="0 0 140 140" fill="none">
          <polygon
            points="70,12 84,50 124,50 94,74 106,112 70,88 34,112 46,74 16,50 56,50"
            fill="#c87941"
          />
        </svg>
      </div>

      {total > 0 && <div className={styles.dots}>{dots}</div>}

      <button className={styles.backBtn} onClick={onBack} aria-label="Volver al inicio">
        <svg width="30" height="30" viewBox="0 0 30 30" fill="none">
          <path d="M 20 6 L 10 15 L 20 24" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {total > 0 && (
        <p className={styles.stats}>{passed} / {total} cards done today</p>
      )}

      <button className={styles.progressLink} onClick={onProgress}>View Progress</button>
    </div>
  )
}
