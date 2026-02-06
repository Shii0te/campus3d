import { useRef } from 'react'

export default function MobileControls({ touchRef, mode, onPause }) {
  const joyId = useRef(null)
  const joyCenter = useRef({ x: 0, y: 0 })
  const joyRadius = 60

  const lookId = useRef(null)
  const lookLast = useRef({ x: 0, y: 0 })

  /* ---------- JOYSTICK MOVE ---------- */

  const joyDown = (e) => {
    e.preventDefault()
    if (joyId.current !== null) return

    joyId.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)

    const r = e.currentTarget.getBoundingClientRect()
    joyCenter.current = {
      x: r.left + r.width / 2,
      y: r.top + r.height / 2
    }

    joyMove(e)
  }

  const joyMove = (e) => {
    if (joyId.current !== e.pointerId) return
    e.preventDefault()

    const dx = e.clientX - joyCenter.current.x
    const dy = e.clientY - joyCenter.current.y
    const len = Math.hypot(dx, dy)
    const k = len > joyRadius ? joyRadius / len : 1

    touchRef.current.moveX = (dx * k) / joyRadius
    touchRef.current.moveY = (dy * k) / joyRadius
  }

  const joyUp = (e) => {
    if (joyId.current !== e.pointerId) return
    e.preventDefault()

    e.currentTarget.releasePointerCapture(e.pointerId)
    joyId.current = null

    touchRef.current.moveX = 0
    touchRef.current.moveY = 0
  }

  /* ---------- LOOK ---------- */

  const lookDown = (e) => {
    e.preventDefault()
    if (lookId.current !== null) return

    lookId.current = e.pointerId
    e.currentTarget.setPointerCapture(e.pointerId)
    lookLast.current = { x: e.clientX, y: e.clientY }
  }

  const lookMove = (e) => {
    if (lookId.current !== e.pointerId) return
    e.preventDefault()

    const dx = e.clientX - lookLast.current.x
    const dy = e.clientY - lookLast.current.y
    lookLast.current = { x: e.clientX, y: e.clientY }

    touchRef.current.lookDX += dx
    touchRef.current.lookDY += dy
  }

  const lookUp = (e) => {
    if (lookId.current !== e.pointerId) return
    e.preventDefault()

    e.currentTarget.releasePointerCapture(e.pointerId)
    lookId.current = null
  }

  /* ---------- BUTTON HELPERS ---------- */

  const press = (key) => (e) => {
    e.preventDefault()
    touchRef.current[key] = true
  }

  const release = (key) => (e) => {
    e.preventDefault()
    touchRef.current[key] = false
  }

  const pulse = (key) => (e) => {
    e.preventDefault()
    touchRef.current[key] = true
    requestAnimationFrame(() => {
      touchRef.current[key] = false
    })
  }

  const toggle = (key) => (e) => {
    e.preventDefault()
    touchRef.current[key] = !touchRef.current[key]
  }

  /* ---------- UI ---------- */

  return (
    <div className="mobile-controls">
      {/* MENU */}
      <button
        className="touch-btn menu"
        onPointerDown={(e) => {
          e.preventDefault()
          onPause()
        }}
      >
        MENU
      </button>

      {/* LOOK */}
      <div
        className="look-zone"
        onPointerDown={lookDown}
        onPointerMove={lookMove}
        onPointerUp={lookUp}
        onPointerCancel={lookUp}
      />

      {/* JOYSTICK */}
      <div
        className="joy-zone"
        onPointerDown={joyDown}
        onPointerMove={joyMove}
        onPointerUp={joyUp}
        onPointerCancel={joyUp}
      />

      {/* ACTIONS */}
      <div className="actions">
        {mode !== 'car' && (
          <button
            className="touch-btn"
            onPointerDown={press('jump')}
            onPointerUp={release('jump')}
          >
            SAUT
          </button>
        )}

        {mode !== 'car' && (
          <button
            className={`touch-btn ${touchRef.current.sprint ? 'active' : ''}`}
            onPointerDown={toggle('sprint')}
          >
            RUN
          </button>
        )}

        {mode === 'car' && (
          <button
            className={`touch-btn ${touchRef.current.boost ? 'active' : ''}`}
            onPointerDown={toggle('boost')}
          >
            BOOST
          </button>
        )}

        {mode === 'car' && (
          <button
            className="touch-btn"
            onPointerDown={press('drift')}
            onPointerUp={release('drift')}
          >
            DRIFT
          </button>
        )}

        <button
          className="touch-btn"
          onPointerDown={pulse('interact')}
        >
          {mode === 'car' ? 'SORTIR' : 'ENTRER'}
        </button>
      </div>
    </div>
  )
}
