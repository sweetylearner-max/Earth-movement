import { useEffect, useRef, useState, useCallback } from 'react'

// Index finger landmark indices (MediaPipe)
const INDEX_MCP = 5   // knuckle
const INDEX_TIP = 8   // fingertip

export default function useHandTracking({ onHandData, videoRef }) {
  const handsRef = useRef(null)
  const cameraRef = useRef(null)
  const [status, setStatus] = useState('idle') // idle | loading | active | error

  const onResults = useCallback((results) => {
    if (!results.multiHandLandmarks || results.multiHandLandmarks.length === 0) {
      onHandData(null)
      return
    }

    const landmarks = results.multiHandLandmarks[0]
    const knuckle = landmarks[INDEX_MCP]
    const tip = landmarks[INDEX_TIP]

    // Direction vector (normalized 0-1 space, flip X for mirror)
    const dx = -(tip.x - knuckle.x)  // flip so pointing right = right
    const dy = -(tip.y - knuckle.y)  // flip so pointing up = up

    // Magnitude — how far they're pointing from center
    const magnitude = Math.sqrt(dx * dx + dy * dy)

    onHandData({
      dx,
      dy,
      magnitude,
      tipX: 1 - tip.x, // mirrored X for overlay
      tipY: tip.y,
      knuckleX: 1 - knuckle.x,
      knuckleY: knuckle.y,
      landmarks,
    })
  }, [onHandData])

  const start = useCallback(async () => {
    if (!videoRef.current) return
    setStatus('loading')

    try {
      const hands = new window.Hands({
        locateFile: (file) =>
          `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
      })

      hands.setOptions({
        maxNumHands: 1,
        modelComplexity: 1,
        minDetectionConfidence: 0.75,
        minTrackingConfidence: 0.65,
      })

      hands.onResults(onResults)
      handsRef.current = hands

      const camera = new window.Camera(videoRef.current, {
        onFrame: async () => {
          if (handsRef.current) {
            await handsRef.current.send({ image: videoRef.current })
          }
        },
        width: 640,
        height: 480,
      })

      await camera.start()
      cameraRef.current = camera
      setStatus('active')
    } catch (err) {
      console.error('Hand tracking error:', err)
      setStatus('error')
    }
  }, [videoRef, onResults])

  const stop = useCallback(() => {
    if (cameraRef.current) {
      cameraRef.current.stop()
      cameraRef.current = null
    }
    handsRef.current = null
    setStatus('idle')
    onHandData(null)
  }, [onHandData])

  useEffect(() => {
    return () => {
      if (cameraRef.current) cameraRef.current.stop()
    }
  }, [])

  return { status, start, stop }
}
