import { useState, useRef } from 'react'
import type { ProfileId } from '../../types'
import {
  loadProfile,
  saveProfile,
  exportProfile,
  importProfile,
  resetProfile,
} from '../../utils/storage'
import styles from './ParentSettings.module.css'

interface Props {
  onBack: () => void
}

const PROFILES: { id: ProfileId; label: string }[] = [
  { id: 'lidia', label: 'Lidia' },
  { id: 'nerea', label: 'Nerea' },
]

export default function ParentSettings({ onBack }: Props) {
  const [sessionSizes, setSessionSizes] = useState<Record<ProfileId, number>>(() => ({
    lidia: loadProfile('lidia').settings.sessionSize,
    nerea: loadProfile('nerea').settings.sessionSize,
  }))
  const [saved, setSaved] = useState(false)
  const importRefs = {
    lidia: useRef<HTMLInputElement>(null),
    nerea: useRef<HTMLInputElement>(null),
  }

  function handleSizeChange(id: ProfileId, val: string) {
    const n = Math.max(3, Math.min(20, parseInt(val) || 10))
    setSessionSizes(s => ({ ...s, [id]: n }))
  }

  function handleSave() {
    for (const { id } of PROFILES) {
      const store = loadProfile(id)
      saveProfile(id, { ...store, settings: { sessionSize: sessionSizes[id] } })
    }
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  function handleImport(id: ProfileId, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      try {
        importProfile(id, ev.target!.result as string)
        alert(`Imported progress for ${id}`)
      } catch {
        alert('Invalid file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function handleReset(id: ProfileId) {
    if (!window.confirm(`Reset all progress for ${id}?`)) return
    if (!window.confirm('Are you sure? This cannot be undone.')) return
    resetProfile(id)
    alert(`Progress for ${id} has been reset.`)
  }

  return (
    <div className={styles.root}>
      <div className={styles.header}>
        <button className={styles.backBtn} onClick={onBack} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M 13 4 L 7 10 L 13 16" stroke="#3a3228" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
        <div>
          <div className={styles.appName}>RTL</div>
          <div className={styles.title}>Parent Settings</div>
        </div>
      </div>

      <div className={styles.section}>
        <div className={styles.sectionTitle}>Session size</div>
        {PROFILES.map(({ id, label }) => (
          <div key={id} className={styles.row}>
            <span className={styles.label}>{label} — cards per session</span>
            <input
              type="number"
              className={styles.numberInput}
              min={3}
              max={20}
              value={sessionSizes[id]}
              onChange={e => handleSizeChange(id, e.target.value)}
            />
          </div>
        ))}
        <div style={{ marginTop: 16, display: 'flex', alignItems: 'center' }}>
          <button className={styles.saveBtn} onClick={handleSave}>Save</button>
          {saved && <span className={styles.saved}>Saved!</span>}
        </div>
      </div>

      {PROFILES.map(({ id, label }) => (
        <div key={id} className={styles.section}>
          <div className={styles.sectionTitle}>{label}</div>
          <div className={styles.actions}>
            <button className={styles.actionBtn} onClick={() => exportProfile(id)}>
              Export progress
            </button>
            <label className={styles.importLabel}>
              Import progress
              <input
                ref={importRefs[id]}
                type="file"
                accept=".json"
                className={styles.hiddenInput}
                onChange={e => handleImport(id, e)}
              />
            </label>
            <button
              className={`${styles.actionBtn} ${styles.dangerBtn}`}
              onClick={() => handleReset(id)}
            >
              Reset profile
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
