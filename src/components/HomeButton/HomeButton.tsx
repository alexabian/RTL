import styles from './HomeButton.module.css'

interface Props {
  onClick: () => void
}

export default function HomeButton({ onClick }: Props) {
  return (
    <button className={styles.btn} onClick={onClick} aria-label="Volver al inicio">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path
          d="M3 10L11 3L19 10V19H14V14H8V19H3V10Z"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  )
}
