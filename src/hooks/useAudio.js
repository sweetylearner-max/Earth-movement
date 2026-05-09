import { useRef, useCallback } from 'react'

export default function useAudio() {
  const ctxRef = useRef(null)
  const droneRef = useRef(null)
  const chorusRef = useRef(null)
  const droneGainRef = useRef(null)
  const chorusGainRef = useRef(null)
  const nasaSourceRef = useRef(null)
  const nasaGainRef = useRef(null)
  const startedRef = useRef(false)

  const init = useCallback(async () => {
    if (startedRef.current) return
    startedRef.current = true

    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ctxRef.current = ctx

    // === DEEP SPACE DRONE ===
    const droneGain = ctx.createGain()
    droneGain.gain.value = 0.08
    droneGainRef.current = droneGain

    const droneOsc1 = ctx.createOscillator()
    droneOsc1.type = 'sine'
    droneOsc1.frequency.value = 55
    const droneOsc2 = ctx.createOscillator()
    droneOsc2.type = 'sine'
    droneOsc2.frequency.value = 55.3 // slight detune = beating effect

    const droneFilter = ctx.createBiquadFilter()
    droneFilter.type = 'lowpass'
    droneFilter.frequency.value = 400

    droneOsc1.connect(droneFilter)
    droneOsc2.connect(droneFilter)
    droneFilter.connect(droneGain)
    droneGain.connect(ctx.destination)
    droneOsc1.start()
    droneOsc2.start()
    droneRef.current = [droneOsc1, droneOsc2]

    // Fade in drone
    droneGain.gain.setValueAtTime(0, ctx.currentTime)
    droneGain.gain.linearRampToValueAtTime(0.08, ctx.currentTime + 3)

    // === CHORUS TONES ===
    const chorusGain = ctx.createGain()
    chorusGain.gain.value = 0
    chorusGainRef.current = chorusGain

    const freqs = [220, 330, 440, 550, 660]
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator()
      osc.type = 'sine'
      osc.frequency.value = f + i * 0.4

      const panner = ctx.createStereoPanner()
      panner.pan.value = (i / freqs.length) * 2 - 1

      const oscGain = ctx.createGain()
      oscGain.gain.value = 0.15 / freqs.length

      osc.connect(oscGain)
      oscGain.connect(panner)
      panner.connect(chorusGain)
      osc.start()
    })
    chorusGain.connect(ctx.destination)

    // === NASA CHORUS RADIO WAVES (archive.org) ===
    try {
      const nasaGain = ctx.createGain()
      nasaGain.gain.value = 0
      nasaGainRef.current = nasaGain
      nasaGain.connect(ctx.destination)

      const response = await fetch(
        'https://archive.org/download/NasaChorusRadioWaves/chorus_waves.mp3'
      )
      const arrayBuffer = await response.arrayBuffer()
      const audioBuffer = await ctx.decodeAudioData(arrayBuffer)

      const source = ctx.createBufferSource()
      source.buffer = audioBuffer
      source.loop = true
      source.connect(nasaGain)
      source.start()
      nasaSourceRef.current = source
    } catch (e) {
      // NASA audio fetch failed — no problem, procedural audio continues
      console.warn('NASA audio unavailable, using procedural only')
    }
  }, [])

  // Call every frame with current rotation speed (0-1)
  const update = useCallback((speed) => {
    if (!ctxRef.current) return
    const ctx = ctxRef.current
    const now = ctx.currentTime

    // Chorus swells with speed
    if (chorusGainRef.current) {
      chorusGainRef.current.gain.setTargetAtTime(
        speed * 0.25, now, 0.3
      )
    }

    // NASA audio fades in with speed
    if (nasaGainRef.current) {
      nasaGainRef.current.gain.setTargetAtTime(
        speed * 0.18, now, 0.5
      )
    }
  }, [])

  const resume = useCallback(() => {
    if (ctxRef.current?.state === 'suspended') {
      ctxRef.current.resume()
    }
  }, [])

  return { init, update, resume }
}
