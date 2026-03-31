import { useEffect, useRef, useState, useCallback } from 'react'
import type { StrokePath } from '../../types'

interface Props {
  strokePaths: StrokePath[]
  size: number
  onDone: () => void
}

const DOT_RADIUS = 7
const STROKE_DURATION = 800
const STROKE_PAUSE = 300

export default function StrokeAnimation({ strokePaths, size, onDone }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [active, setActive] = useState(true)
  const cancelRef = useRef(false)

  const runAnimation = useCallback(async () => {
    cancelRef.current = false
    const svg = svgRef.current
    if (!svg) return

    // Clear previous paths
    while (svg.firstChild) svg.removeChild(svg.firstChild)

    const scale = size / 200

    for (let i = 0; i < strokePaths.length; i++) {
      if (cancelRef.current) return
      const sp = strokePaths[i]

      // Create path element to measure length
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      pathEl.setAttribute('d', scalePath(sp.d, scale))
      pathEl.setAttribute('fill', 'none')
      pathEl.setAttribute('stroke', 'transparent')
      pathEl.setAttribute('stroke-width', '0')
      svg.appendChild(pathEl)

      const length = pathEl.getTotalLength()

      // Trace path with animated stroke
      const traceEl = document.createElementNS('http://www.w3.org/2000/svg', 'path')
      traceEl.setAttribute('d', scalePath(sp.d, scale))
      traceEl.setAttribute('fill', 'none')
      traceEl.setAttribute('stroke', '#c87941')
      traceEl.setAttribute('stroke-width', String(3 * scale))
      traceEl.setAttribute('stroke-linecap', 'round')
      traceEl.setAttribute('stroke-dasharray', String(length))
      traceEl.setAttribute('stroke-dashoffset', String(length))
      svg.appendChild(traceEl)

      // Moving dot
      const dotEl = document.createElementNS('http://www.w3.org/2000/svg', 'circle')
      dotEl.setAttribute('r', String(DOT_RADIUS * scale))
      dotEl.setAttribute('fill', '#c87941')
      const startPt = pathEl.getPointAtLength(0)
      dotEl.setAttribute('cx', String(startPt.x))
      dotEl.setAttribute('cy', String(startPt.y))
      svg.appendChild(dotEl)

      // Arrow head (triangle pointing forward)
      const arrowEl = document.createElementNS('http://www.w3.org/2000/svg', 'polygon')
      arrowEl.setAttribute('fill', '#c87941')
      svg.appendChild(arrowEl)

      await animateStroke(pathEl, traceEl, dotEl, arrowEl, length, scale)
      if (cancelRef.current) return

      await sleep(STROKE_PAUSE)
      if (cancelRef.current) return
    }

    setActive(false)
    onDone()
  }, [strokePaths, size, onDone])

  useEffect(() => {
    runAnimation()
    return () => { cancelRef.current = true }
  }, [runAnimation])

  if (!active) return null

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 10,
      }}
    />
  )
}

function scalePath(d: string, scale: number): string {
  return d.replace(/(-?\d+\.?\d*)/g, (m) => String(parseFloat(m) * scale))
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function animateStroke(
  pathEl: SVGPathElement,
  traceEl: SVGPathElement,
  dotEl: SVGCircleElement,
  arrowEl: SVGPolygonElement,
  length: number,
  scale: number,
): Promise<void> {
  return new Promise(resolve => {
    const start = performance.now()
    const arrowSize = 8 * scale

    function frame(now: number) {
      const elapsed = now - start
      const t = Math.min(elapsed / STROKE_DURATION, 1)
      const drawn = t * length

      traceEl.setAttribute('stroke-dashoffset', String(length - drawn))

      const pt = pathEl.getPointAtLength(drawn)
      dotEl.setAttribute('cx', String(pt.x))
      dotEl.setAttribute('cy', String(pt.y))

      // Direction from slightly behind
      const t2 = Math.max(0, drawn - 2 * scale)
      const pt2 = pathEl.getPointAtLength(t2)
      const dx = pt.x - pt2.x
      const dy = pt.y - pt2.y
      const len2 = Math.sqrt(dx * dx + dy * dy) || 1
      const nx = dx / len2
      const ny = dy / len2
      const px = -ny
      const py = nx

      const tip = { x: pt.x + nx * arrowSize * 1.5, y: pt.y + ny * arrowSize * 1.5 }
      const base1 = { x: pt.x + px * arrowSize * 0.6, y: pt.y + py * arrowSize * 0.6 }
      const base2 = { x: pt.x - px * arrowSize * 0.6, y: pt.y - py * arrowSize * 0.6 }
      arrowEl.setAttribute('points', `${tip.x},${tip.y} ${base1.x},${base1.y} ${base2.x},${base2.y}`)

      if (t < 1) {
        requestAnimationFrame(frame)
      } else {
        resolve()
      }
    }

    requestAnimationFrame(frame)
  })
}
