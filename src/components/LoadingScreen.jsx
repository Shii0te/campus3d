import { useEffect, useState, useRef } from 'react'
import '../styles/loading.css'

export default function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0)
  const [fadeOut, setFadeOut] = useState(false)
  const onCompleteRef = useRef(onComplete)

  useEffect(() => {
    onCompleteRef.current = onComplete
  }, [onComplete])

  useEffect(() => {
    const DURATION = 2000
    const startTime = Date.now()
    
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const newProgress = Math.min((elapsed / DURATION) * 100, 100)
      
      setProgress(newProgress)
      
      if (newProgress >= 100) {
        clearInterval(interval)
        // Exécuter la téléportation AVANT le fade-out
        onCompleteRef.current?.()
        // Petit délai pour que la scène charge, puis fade-out
        setTimeout(() => {
          setFadeOut(true)
        }, 100)
      }
    }, 16)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className={`loading-root ${fadeOut ? 'fade-out' : ''}`}>
      <div className="loading-content">
        <div className="portal">
          <div className="ring ring-outer"></div>
          <div className="ring ring-middle"></div>
          <div className="ring-inner"></div>
          <div className="center-dot"></div>
        </div>

        <div className="loading-section">
          <p className="loading-text">Téléportation en cours</p>
          
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          </div>
          
          <p className="progress-text">{Math.round(progress)}%</p>
        </div>

        <div className="floating-dots">
          <div className="dot"></div>
          <div className="dot"></div>
          <div className="dot"></div>
        </div>
      </div>
    </div>
  )
}
