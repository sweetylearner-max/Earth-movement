import React from 'react'
import './HUD.css'

export default function HUD({ trackingStatus, handDetected, speed }) {
  const speedPct = Math.round(speed * 100)

  return (
    <>
      {/* Top header */}
      <div className="hud-header">
        <div className="hud-logo">
          <span className="hud-icon">🌍</span>
          <span className="hud-title">EARTH HAND TRACKER</span>
        </div>
        <div className="hud-credit">Developed by Akanksha Bursu · 2nd Year</div>
      </div>

      {/* Status badge */}
      <div className="hud-status">
        <div className={`status-dot ${trackingStatus === 'active' ? (handDetected ? 'hand' : 'ready') : trackingStatus}`} />
        <span className="status-text">
          {trackingStatus === 'idle' && 'Camera Off'}
          {trackingStatus === 'loading' && 'Loading MediaPipe…'}
          {trackingStatus === 'active' && (handDetected ? '✋ Hand Detected' : '🔍 Show your hand')}
          {trackingStatus === 'error' && 'Camera Error'}
        </span>
      </div>

      {/* Speed meter */}
      <div className="hud-speed">
        <div className="speed-label">SPIN SPEED</div>
        <div className="speed-bar">
          <div className="speed-fill" style={{ width: `${speedPct}%` }} />
        </div>
        <div className="speed-value">{speedPct}%</div>
      </div>

      {/* Instructions */}
      <div className="hud-instructions">
        <div className="inst-title">HOW TO USE</div>
        <div className="inst-item">👆 Point index finger → Earth spins</div>
        <div className="inst-item">↔️ Left/Right = Y-axis rotation</div>
        <div className="inst-item">↕️ Up/Down = X-axis tilt</div>
        <div className="inst-item">🔊 Speed controls audio intensity</div>
      </div>
    </>
  )
}
