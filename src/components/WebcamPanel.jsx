import React, { useEffect, useRef } from 'react'
import './WebcamPanel.css'

const CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
]

export default function WebcamPanel({ videoRef, handData }) {
  const skeletonRef = useRef(null)

  useEffect(() => {
    let raf
    const draw = () => {
      raf = requestAnimationFrame(draw)
      const canvas = skeletonRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      const hand = handData.current
      if (!hand?.landmarks) return

      const W = canvas.width
      const H = canvas.height
      const lm = hand.landmarks

      // Draw connections
      ctx.strokeStyle = 'rgba(0,212,255,0.6)'
      ctx.lineWidth = 1.5
      CONNECTIONS.forEach(([a, b]) => {
        ctx.beginPath()
        ctx.moveTo((1 - lm[a].x) * W, lm[a].y * H)
        ctx.lineTo((1 - lm[b].x) * W, lm[b].y * H)
        ctx.stroke()
      })

      // Draw landmarks
      lm.forEach((p, i) => {
        ctx.beginPath()
        ctx.arc((1 - p.x) * W, p.y * H, i === 8 ? 5 : 3, 0, Math.PI * 2)
        ctx.fillStyle = i === 8 ? '#ffd700' : '#00d4ff'
        ctx.fill()
      })
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [handData])

  return (
    <div className="webcam-panel">
      <div className="webcam-label">👁️ HAND TRACKING</div>
      <div className="webcam-feed">
        <video
          ref={videoRef}
          className="webcam-video"
          autoPlay
          muted
          playsInline
        />
        <canvas
          ref={skeletonRef}
          className="webcam-skeleton"
          width={240}
          height={180}
        />
      </div>
    </div>
  )
}
