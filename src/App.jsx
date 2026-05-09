import React, { useState, useRef, useCallback } from 'react'
import EarthScene from './components/EarthScene'
import WebcamPanel from './components/WebcamPanel'
import HUD from './components/HUD'
import useHandTracking from './hooks/useHandTracking'
import useAudio from './hooks/useAudio'
import './App.css'

export default function App() {
  const videoRef = useRef(null)
  const handDataRef = useRef(null)       // live hand data (ref, not state — no re-render)
  const overlayCanvasRef = useRef(null)
  const [handDetected, setHandDetected] = useState(false)
  const [speed, setSpeed] = useState(0)
  const [trackingOn, setTrackingOn] = useState(false)

  const audio = useAudio()

  const handleHandData = useCallback((data) => {
    handDataRef.current = data
    setHandDetected(!!data)
  }, [])

  const { status, start, stop } = useHandTracking({
    onHandData: handleHandData,
    videoRef,
  })

  const handleSpeedUpdate = useCallback((s) => {
    setSpeed(s)
    audio.update(s)
  }, [audio])

  const toggleTracking = async () => {
    if (trackingOn) {
      stop()
      setTrackingOn(false)
    } else {
      await audio.init()
      audio.resume()
      await start()
      setTrackingOn(true)
    }
  }

  return (
    <div className="app">
      {/* 3D Earth canvas */}
      <EarthScene
        handData={handDataRef}
        onSpeedUpdate={handleSpeedUpdate}
        canvasOverlayRef={overlayCanvasRef}
      />

      {/* Arrow + particle overlay on top of Earth */}
      <canvas
        ref={overlayCanvasRef}
        className="arrow-overlay"
        width={window.innerWidth}
        height={window.innerHeight}
      />

      {/* HUD */}
      <HUD trackingStatus={status} handDetected={handDetected} speed={speed} />

      {/* Webcam panel (only when active) */}
      {trackingOn && (
        <WebcamPanel videoRef={videoRef} handData={handDataRef} />
      )}

      {/* Start / Stop button */}
      <button
        className={`start-btn ${trackingOn ? 'stop' : 'start'}`}
        onClick={toggleTracking}
      >
        {status === 'loading'
          ? '⏳ Loading…'
          : trackingOn
          ? '⏹ Stop Tracking'
          : '▶ Start Hand Tracking'}
      </button>
    </div>
  )
}
