import type { ProfileId } from '../../types'
import styles from './ProfileSelector.module.css'

interface Props {
  onSelectProfile: (id: ProfileId) => void
  onSettings: () => void
  onProgress: (id: ProfileId) => void
}

const PROFILES: { id: ProfileId; name: string; colour: string; emoji: string }[] = [
  { id: 'lidia', name: 'Lidia', colour: '#5b8fa8', emoji: '😸' },
  { id: 'nerea', name: 'Nerea', colour: '#c87941', emoji: '🐰' },
]

export default function ProfileSelector({ onSelectProfile, onSettings, onProgress }: Props) {
  return (
    <div className={styles.root}>
      <div className={styles.logotype} aria-label="RTL">RTL</div>

      <div className={styles.avatars}>
        {PROFILES.map(p => (
          <button
            key={p.id}
            className={styles.avatarBtn}
            onClick={() => onSelectProfile(p.id)}
            aria-label={`Perfil de ${p.name}`}
          >
            <div className={styles.circle} style={{ background: p.colour }}>
              <span className={styles.emoji}>{p.emoji}</span>
            </div>
            <span className={styles.name}>{p.name}</span>
          </button>
        ))}
      </div>

      <div className={styles.links}>
        <button className={styles.link} onClick={onSettings}>Parent Settings</button>
        <button className={styles.link} onClick={() => onProgress('lidia')}>Progress — Lidia</button>
        <button className={styles.link} onClick={() => onProgress('nerea')}>Progress — Nerea</button>
      </div>
    </div>
  )
}
