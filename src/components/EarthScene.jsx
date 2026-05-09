import { useEffect, useRef, useCallback } from 'react'
import * as THREE from 'three'

// NASA Blue Marble + cloud texture URLs (public domain)
const EARTH_TEXTURE = 'https://eoimages.gsfc.nasa.gov/images/imagerecords/74000/74117/world.200408.3x5400x2700.jpg'
const CLOUD_TEXTURE = 'https://eoimages.gsfc.nasa.gov/images/imagerecords/57000/57747/cloud_combined_2048.jpg'
// Fallback: simple colored earth if NASA CDN fails
const EARTH_FALLBACK = null

export default function EarthScene({ handData, onSpeedUpdate, canvasOverlayRef }) {
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const earthRef = useRef(null)
  const cloudsRef = useRef(null)
  const rotSpeedRef = useRef({ y: 0, x: 0 })
  const frameRef = useRef(null)

  // Draw arrow overlay on canvas
  const drawOverlay = useCallback((hand) => {
    const canvas = canvasOverlayRef?.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    const W = canvas.width
    const H = canvas.height
    ctx.clearRect(0, 0, W, H)

    if (!hand) return

    const tipX = hand.tipX * W
    const tipY = hand.tipY * H
    const knuckleX = hand.knuckleX * W
    const knuckleY = hand.knuckleY * H

    // Glowing arrow from knuckle to tip
    const dx = tipX - knuckleX
    const dy = tipY - knuckleY
    const len = Math.sqrt(dx * dx + dy * dy)
    if (len < 5) return

    // Arrow line
    ctx.save()
    ctx.strokeStyle = '#00d4ff'
    ctx.lineWidth = 3
    ctx.shadowColor = '#00d4ff'
    ctx.shadowBlur = 18
    ctx.globalAlpha = 0.9
    ctx.beginPath()
    ctx.moveTo(knuckleX, knuckleY)
    ctx.lineTo(tipX, tipY)
    ctx.stroke()

    // Arrowhead
    const angle = Math.atan2(dy, dx)
    const headLen = 18
    ctx.beginPath()
    ctx.moveTo(tipX, tipY)
    ctx.lineTo(
      tipX - headLen * Math.cos(angle - Math.PI / 6),
      tipY - headLen * Math.sin(angle - Math.PI / 6)
    )
    ctx.moveTo(tipX, tipY)
    ctx.lineTo(
      tipX - headLen * Math.cos(angle + Math.PI / 6),
      tipY - headLen * Math.sin(angle + Math.PI / 6)
    )
    ctx.stroke()

    // Glowing dot at fingertip
    const gradient = ctx.createRadialGradient(tipX, tipY, 0, tipX, tipY, 20)
    gradient.addColorStop(0, 'rgba(0,212,255,0.9)')
    gradient.addColorStop(1, 'rgba(0,212,255,0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(tipX, tipY, 20, 0, Math.PI * 2)
    ctx.fill()

    ctx.restore()

    // Particles trailing from tip
    for (let i = 0; i < 5; i++) {
      const px = tipX + (Math.random() - 0.5) * 30
      const py = tipY + (Math.random() - 0.5) * 30
      ctx.save()
      ctx.fillStyle = `rgba(0,212,255,${Math.random() * 0.5})`
      ctx.beginPath()
      ctx.arc(px, py, Math.random() * 3, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
  }, [canvasOverlayRef])

  useEffect(() => {
    const mount = mountRef.current
    if (!mount) return

    // ── Renderer ──
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    renderer.setPixelRatio(window.devicePixelRatio)
    renderer.setSize(mount.clientWidth, mount.clientHeight)
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.2
    mount.appendChild(renderer.domElement)

    // ── Scene & Camera ──
    const scene = new THREE.Scene()
    sceneRef.current = scene
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 1000)
    camera.position.z = 2.8

    // ── Stars ──
    const starGeometry = new THREE.BufferGeometry()
    const starCount = 5000
    const starPositions = new Float32Array(starCount * 3)
    for (let i = 0; i < starCount * 3; i++) {
      starPositions[i] = (Math.random() - 0.5) * 400
    }
    starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
    const starMaterial = new THREE.PointsMaterial({
      color: 0xffffff, size: 0.12, sizeAttenuation: true,
    })
    scene.add(new THREE.Points(starGeometry, starMaterial))

    // ── Lighting ──
    const ambientLight = new THREE.AmbientLight(0x222244, 0.6)
    scene.add(ambientLight)
    const sunLight = new THREE.DirectionalLight(0xffffff, 2.2)
    sunLight.position.set(5, 3, 5)
    scene.add(sunLight)

    // ── Earth ──
    const earthGeo = new THREE.SphereGeometry(1, 64, 64)
    const loader = new THREE.TextureLoader()

    // Load NASA Blue Marble texture
    loader.load(
      EARTH_TEXTURE,
      (texture) => {
        earthRef.current.material.map = texture
        earthRef.current.material.needsUpdate = true
      },
      undefined,
      () => {
        // Fallback: procedural earth
        const canvas = document.createElement('canvas')
        canvas.width = 512; canvas.height = 256
        const ctx = canvas.getContext('2d')
        const grad = ctx.createLinearGradient(0, 0, 0, 256)
        grad.addColorStop(0, '#1a3a6b')
        grad.addColorStop(0.4, '#1a6be0')
        grad.addColorStop(0.6, '#2d8a4e')
        grad.addColorStop(1, '#1a3a6b')
        ctx.fillStyle = grad
        ctx.fillRect(0, 0, 512, 256)
        earthRef.current.material.map = new THREE.CanvasTexture(canvas)
        earthRef.current.material.needsUpdate = true
      }
    )

    const earthMat = new THREE.MeshPhongMaterial({
      color: 0x2244aa,
      specular: new THREE.Color(0x333333),
      shininess: 15,
    })
    const earth = new THREE.Mesh(earthGeo, earthMat)
    earthRef.current = earth
    scene.add(earth)

    // ── Cloud Layer ──
    const cloudGeo = new THREE.SphereGeometry(1.02, 64, 64)
    loader.load(CLOUD_TEXTURE, (texture) => {
      cloudsRef.current.material.alphaMap = texture
      cloudsRef.current.material.needsUpdate = true
    })
    const cloudMat = new THREE.MeshPhongMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.35,
    })
    const clouds = new THREE.Mesh(cloudGeo, cloudMat)
    cloudsRef.current = clouds
    scene.add(clouds)

    // ── Atmosphere Glow ──
    const atmosGeo = new THREE.SphereGeometry(1.08, 64, 64)
    const atmosMat = new THREE.MeshPhongMaterial({
      color: 0x0066ff,
      transparent: true,
      opacity: 0.08,
      side: THREE.FrontSide,
    })
    scene.add(new THREE.Mesh(atmosGeo, atmosMat))

    // ── Resize handler ──
    const onResize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight
      camera.updateProjectionMatrix()
      renderer.setSize(mount.clientWidth, mount.clientHeight)
    }
    window.addEventListener('resize', onResize)

    // ── Animation loop ──
    const clock = new THREE.Clock()
    let currentSpeed = 0

    const animate = () => {
      frameRef.current = requestAnimationFrame(animate)
      const delta = clock.getDelta()

      const hand = handData.current
      const target = { y: 0, x: 0 }

      if (hand) {
        // Map finger direction to spin speed
        target.y = hand.dx * 3.5
        target.x = hand.dy * 1.5
      } else {
        // Auto-rotate when no hand
        target.y = 0.08
        target.x = 0
      }

      // Smooth interpolation
      rotSpeedRef.current.y += (target.y - rotSpeedRef.current.y) * 0.08
      rotSpeedRef.current.x += (target.x - rotSpeedRef.current.x) * 0.08

      if (earthRef.current) {
        earthRef.current.rotation.y += rotSpeedRef.current.y * delta
        earthRef.current.rotation.x += rotSpeedRef.current.x * delta
        // Clamp X tilt
        earthRef.current.rotation.x = Math.max(-0.6, Math.min(0.6, earthRef.current.rotation.x))
      }
      if (cloudsRef.current) {
        cloudsRef.current.rotation.y += rotSpeedRef.current.y * delta * 1.08
        cloudsRef.current.rotation.x = earthRef.current?.rotation.x || 0
      }

      // Speed for audio
      currentSpeed = Math.min(1, Math.abs(rotSpeedRef.current.y) / 2)
      onSpeedUpdate(currentSpeed)

      // Overlay
      drawOverlay(hand)

      renderer.render(scene, camera)
    }
    animate()

    return () => {
      cancelAnimationFrame(frameRef.current)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      mount.removeChild(renderer.domElement)
    }
  }, [drawOverlay, onSpeedUpdate])

  return (
    <div
      ref={mountRef}
      style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
    />
  )
}
