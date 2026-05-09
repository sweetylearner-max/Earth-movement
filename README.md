# 🌍 Earth Hand Tracker

**Developed by:** Akanksha Bursu  
**Year:** 2nd Year Study Project  
**Inspired by:** Interactive 3D Earth with MediaPipe Hand Tracking

---

## What is this?

Point your index finger at the webcam → the 3D Earth spins in that direction!

- 👆 **Hand Tracking** via MediaPipe Hands (real-time, in-browser)
- 🌍 **3D Earth** with NASA Blue Marble satellite textures (Three.js)
- ☁️ Cloud layer + atmospheric glow + 5,000 stars
- 🔊 **Procedural space audio** via Web Audio API — swells with spin speed
- 🎵 NASA Chorus Radio Waves from Van Allen Probes (archive.org)
- 👁️ Live webcam panel with hand skeleton overlay
- 💫 Glowing directional arrow + particle effects

---

## Tech Stack

| Tech | Purpose |
|------|---------|
| React + Vite | UI framework & build |
| Three.js | 3D rendering, ACES tone mapping |
| MediaPipe Hands (CDN) | Real-time hand landmark detection |
| Web Audio API | Procedural space drone + chorus tones |
| Canvas 2D | Arrow overlay + particles |

---

## How to Run

```bash
npm install
npm run dev
```

Open http://localhost:5173

Click **▶ Start Hand Tracking** → allow webcam → point your finger!

---

## How it Works

1. MediaPipe detects 21 hand landmarks at ~30fps
2. Direction vector from **index knuckle (5) → fingertip (8)** is calculated
3. Horizontal angle → Earth **Y-axis rotation speed**
4. Vertical angle → Earth **X-axis tilt**
5. Magnitude (how far you point) → **spin intensity**
6. Speed → controls audio layer volumes reactively

---

## Build

```bash
npm run build
npm run preview
```

---

*"Look again at that dot. That's here. That's home. That's us." — Carl Sagan*
