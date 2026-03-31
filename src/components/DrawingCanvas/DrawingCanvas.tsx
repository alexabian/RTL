import { useRef, useEffect, useCallback, useState } from 'react'
import type { LetterCard } from '../../types'
import StrokeAnimation from '../StrokeAnimation/StrokeAnimation'
import styles from './DrawingCanvas.module.css'

interface Props {
  card: LetterCard
  showReference: boolean
  onFirstStroke: () => void
  animKey: number          // increment to re-trigger animation
  onReplayRequest: () => void
}

export default function DrawingCanvas({
  card,
  showReference,
  onFirstStroke,
  animKey,
  onReplayRequest,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const drawing = useRef(false)
  const hasStroke = useRef(false)
  const [animating, setAnimating] = useState(true)
  const [canvasSize, setCanvasSize] = useState(480)

  // Measure wrapper size for animation overlay
  useEffect(() => {
    const el = wrapperRef.current
    if (!el) return
    const ro = new ResizeObserver(entries => {
      const rect = entries[0].contentRect
      setCanvasSize(Math.min(rect.width, rect.height))
    })
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // Re-trigger animation when animKey changes
  useEffect(() => {
    setAnimating(true)
    hasStroke.current = false
    clearCanvas()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animKey])

  function clearCanvas() {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    hasStroke.current = false
  }

  function handleAnimDone() {
    setAnimating(false)
  }

  const getPos = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!
    const rect = canvas.getBoundingClientRect()
    const scaleX = canvas.width / rect.width
    const scaleY = canvas.height / rect.height
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    }
  }, [])

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (animating) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drawing.current = true
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    ctx.beginPath()
    const { x, y } = getPos(e)
    ctx.moveTo(x, y)

    if (!hasStroke.current) {
      hasStroke.current = true
      onFirstStroke()
    }
  }, [animating, getPos, onFirstStroke])

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || animating) return
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    ctx.strokeStyle = '#3a3228'
    ctx.lineWidth = 4
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    const { x, y } = getPos(e)
    ctx.lineTo(x, y)
    ctx.stroke()
  }, [animating, getPos])

  const onPointerUp = useCallback(() => {
    drawing.current = false
  }, [])

  function handleClear() {
    clearCanvas()
  }

  function handleReplay() {
    onReplayRequest()
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <canvas
        ref={canvasRef}
        className={styles.canvas}
        width={480}
        height={480}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{ pointerEvents: animating ? 'none' : 'auto' }}
      />

      {animating && (
        <StrokeAnimation
          key={animKey}
          strokePaths={card.strokePaths}
          size={canvasSize}
          onDone={handleAnimDone}
        />
      )}

      {showReference && (
        <div className={styles.referenceOverlay}>
          <span className={styles.referenceLetter}>{card.display}</span>
        </div>
      )}

      {!animating && (
        <>
          <button
            className={styles.clearBtn}
            onClick={handleClear}
            aria-label="Borrar"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <line x1="3" y1="3" x2="15" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
              <line x1="15" y1="3" x2="3" y2="15" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
          </button>
          <button
            className={styles.replayBtn}
            onClick={handleReplay}
            aria-label="Repetir animación"
          >
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M4 11a7 7 0 1 0 1.5-4.3" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
              <polyline points="4,4 4,9 9,9" stroke="white" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </>
      )}
    </div>
  )
}
