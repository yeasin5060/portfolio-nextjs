'use client'

import React, { useEffect, useRef } from 'react'

/**
 * Real Harvard spectral star colors (O/B blue-white → A white → F ivory → G gold → K amber).
 */
const SPECTRAL_COLORS_DARK = [
  [180, 212, 255], // B blue-white
  [244, 248, 255], // A crisp white
  [255, 244, 222], // F warm ivory
  [255, 224, 162], // G solar gold
  [255, 184, 128], // K soft amber
  [214, 228, 255], // A/B pale ice
]

const SPECTRAL_COLORS_LIGHT = [
  [30, 64, 175],
  [51, 65, 85],
  [146, 64, 14],
  [180, 83, 9],
  [71, 85, 105],
  [3, 105, 161],
]

/**
 * Generates a soft circular Gaussian PSF star sprite for photorealistic pinpoint stars
 * (no blocky square pixels, ultra-fast drawImage at 60fps).
 */
function createStarSprite(rgb, withSpikes = false, isLight = false) {
  const size = withSpikes ? 64 : 24
  const half = size / 2
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return off

  const [r, g, b] = rgb
  const grad = octx.createRadialGradient(half, half, 0, half, half, half * (withSpikes ? 0.58 : 0.92))
  if (isLight) {
    // Rich dark observatory core so stars remain crisp and visible on light backgrounds
    grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 1)`)
    grad.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.85)`)
    grad.addColorStop(0.55, `rgba(${r}, ${g}, ${b}, 0.22)`)
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  } else {
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
    grad.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.95)`)
    grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.28)`)
    grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
  }

  octx.fillStyle = grad
  octx.beginPath()
  octx.arc(half, half, half, 0, Math.PI * 2)
  octx.fill()

  // Delicate optical 4-point diffraction spikes for bright foreground stars
  if (withSpikes) {
    const drawArm = (x0, y0, x1, y1) => {
      const lg = octx.createLinearGradient(x0, y0, x1, y1)
      lg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      lg.addColorStop(0.5, isLight ? `rgba(${r}, ${g}, ${b}, 0.55)` : 'rgba(255, 255, 255, 0.72)')
      lg.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)
      octx.strokeStyle = lg
      octx.lineWidth = 0.95
      octx.beginPath()
      octx.moveTo(x0, y0)
      octx.lineTo(x1, y1)
      octx.stroke()
    }
    drawArm(2, half, size - 2, half)
    drawArm(half, 2, half, size - 2)
  }

  return off
}

/**
 * AmbientBackground - Authentic Milky Way, Real Sagittarius A*, & Photorealistic Spectral Stars
 * Features:
 * 1. Real top-down face-on NASA Milky Way photograph (public/milky-way-bg.jpg) smoothly rotating 360°
 * 2. Real Event Horizon Telescope-style Sagittarius A* (public/sgr-a-star.jpg) seamlessly composited
 *    at the center with solid #000000 Event Horizon shadow & ZERO blinking
 * 3. Photorealistic Gaussian PSF stars using Harvard spectral temperatures (O/B/A/F/G/K)
 *    with optical 4-point diffraction spikes on hero stars (NO square pixels, NO harsh blinking)
 * 4. Falling stars spiraling silently inward with gravitational redshift fade into Sagittarius A*
 * 5. Calm deep-field outer stars & rare graceful shooting stars
 */
const AmbientBackground = () => {
  const galaxyBoxRef = useRef(null)
  const sgrBoxRef = useRef(null)
  const shadowRef = useRef(null)
  const canvasRef = useRef(null)
  const progressRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: true })
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isCoarse = window.matchMedia('(pointer: coarse)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let hasInitialized = false
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let isDark = document.documentElement.classList.contains('dark')
    let rafId = null
    let isPaused = document.hidden

    const pointer = { x: width * 0.5, y: height * 0.5, active: false }
    const smoothPointer = { x: 0, y: 0 }
    let scrollY = window.scrollY
    let smoothScroll = scrollY

    let galaxySpin = 0
    let sgrSpin = 0

    // Pre-render photorealistic Gaussian PSF star sprites ONCE (ultra-smooth 60fps!)
    const darkStarSprites = SPECTRAL_COLORS_DARK.map((rgb) => createStarSprite(rgb, false, false))
    const darkHeroSprites = SPECTRAL_COLORS_DARK.map((rgb) => createStarSprite(rgb, true, false))
    const lightStarSprites = SPECTRAL_COLORS_LIGHT.map((rgb) => createStarSprite(rgb, false, true))
    const lightHeroSprites = SPECTRAL_COLORS_LIGHT.map((rgb) => createStarSprite(rgb, true, true))

    let bgStars = []
    let orbitStars = []
    let fallingStars = []
    let accretionWisps = []
    let ripples = []
    let meteors = []
    let nextMeteorAt = performance.now() + 2600 + Math.random() * 3200

    let galaxySize = 1000
    let sgrBoxSize = 210
    let bhRadius = 33

    const createFallingStar = (initialSpread = false) => {
      const outer = galaxySize * 0.36
      const startR = initialSpread
        ? bhRadius * 1.6 + Math.random() * (outer - bhRadius * 1.6)
        : outer * (0.72 + Math.random() * 0.3)
      return {
        r: startR,
        angle: Math.random() * Math.PI * 2,
        radialSpeed: 0.25 + Math.random() * 0.34,
        size: 3.4 + Math.random() * 3.0,
        colorIdx: Math.floor(Math.random() * 4),
        trail: [],
      }
    }

    const initScene = () => {
      const minDim = Math.min(width, height)
      const maxDim = Math.max(width, height)
      galaxySize = Math.max(minDim * 1.24, maxDim * 0.86)
      sgrBoxSize = Math.max(150, Math.min(275, galaxySize * 0.205))
      bhRadius = sgrBoxSize * 0.156

      if (galaxyBoxRef.current) {
        const gSize = Math.round(galaxySize)
        galaxyBoxRef.current.style.width = `${gSize}px`
        galaxyBoxRef.current.style.height = `${gSize}px`
      }
      if (sgrBoxRef.current) {
        const bSize = Math.round(sgrBoxSize)
        sgrBoxRef.current.style.width = `${bSize}px`
        sgrBoxRef.current.style.height = `${bSize}px`
      }
      if (shadowRef.current) {
        const dSize = Math.round(bhRadius * 2.02)
        shadowRef.current.style.width = `${dSize}px`
        shadowRef.current.style.height = `${dSize}px`
      }

      const isMobile = width < 640
      const isTablet = width < 1024

      // 1. Deep outer cosmos pinpoint stars (Gaussian PSF, optical spikes on rare bright ones)
      const bgCount = isMobile ? 65 : isTablet ? 140 : 220
      bgStars = Array.from({ length: bgCount }, () => {
        const isHero = Math.random() < 0.085
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          spriteSize: isHero ? 18 + Math.random() * 14 : 3.2 + Math.random() * 4.2,
          alpha: isHero ? 0.85 + Math.random() * 0.15 : 0.34 + Math.random() * 0.56,
          twSpeed: 0.3 + Math.random() * 0.7,
          phase: Math.random() * Math.PI * 2,
          colorIdx: Math.floor(Math.random() * SPECTRAL_COLORS_DARK.length),
          isHero,
        }
      })

      // 2. Smoothly orbiting Milky Way spiral stars (realistic spectral colors & Gaussian PSF)
      const oCount = isMobile ? 180 : isTablet ? 420 : 720
      const maxR = galaxySize * 0.45
      orbitStars = Array.from({ length: oCount }, (_, idx) => {
        const u = Math.pow(Math.random(), 1.35)
        const r = sgrBoxSize * 0.42 + u * (maxR - sgrBoxSize * 0.42)
        const normR = (r - bhRadius) / Math.max(1, maxR - bhRadius)
        const armIdx = idx % 2
        const twist = -Math.log(Math.max(r / galaxySize, 0.04)) * 2.65
        const scatter = (Math.random() - 0.5 + (Math.random() - 0.5)) * (0.34 + normR * 0.72)
        const angle = armIdx * Math.PI + twist + scatter
        const speed = -(0.0022 / Math.pow(normR + 0.18, 0.65)) * (0.82 + Math.random() * 0.36)
        const isHero = Math.random() < 0.042

        let colorIdx
        if (normR < 0.24) colorIdx = Math.random() < 0.7 ? 3 : 2
        else if (normR < 0.62) colorIdx = Math.random() < 0.25 ? 0 : Math.floor(Math.random() * 3)
        else colorIdx = Math.random() < 0.6 ? 5 : 1

        return {
          r,
          normR,
          angle,
          speed,
          spriteSize: isHero ? 16 + Math.random() * 12 : 2.8 + Math.random() * 3.8,
          alpha: isHero ? 0.88 : (0.35 + Math.random() * 0.52) * (1 - normR * 0.28),
          colorIdx,
          isHero,
          twSpeed: 0.3 + Math.random() * 0.75,
          phase: Math.random() * Math.PI * 2,
        }
      })

      // 3. Stars silently spiraling into Sagittarius A*
      const fsCount = isMobile ? 8 : isTablet ? 12 : 18
      fallingStars = Array.from({ length: fsCount }, () => createFallingStar(true))

      // 4. Steady swirling accretion plasma wisps feeding into Sagittarius A* (zero blinking!)
      const wCount = isMobile ? 36 : isTablet ? 64 : 88
      accretionWisps = Array.from({ length: wCount }, () => {
        const u = Math.pow(Math.random(), 1.2)
        const r = bhRadius * 1.05 + u * (bhRadius * 2.55)
        const normD = (r - bhRadius * 1.05) / Math.max(1, bhRadius * 2.55)
        return {
          r,
          normD,
          angle: Math.random() * Math.PI * 2,
          arcLen: 0.22 + Math.random() * 0.58,
          speed: -(0.0085 + Math.random() * 0.009) / Math.pow(normD + 0.26, 0.8),
          pull: 0.04 + Math.random() * 0.085,
          width: 0.75 + Math.random() * 1.9 * (1 - normD * 0.35),
          alpha: (0.12 + Math.random() * 0.24) * (1 - normD * 0.55),
          temp: Math.random(),
        }
      })

      ripples = []
      meteors = []
    }

    const spawnMeteor = () => {
      const fromRight = Math.random() > 0.35
      const startX = fromRight ? width * (0.35 + Math.random() * 0.65) : width * (Math.random() * 0.55)
      const startY = -24 + Math.random() * (height * 0.32)
      const speed = 7.8 + Math.random() * 4.8
      const angle = (fromRight ? 140 + Math.random() * 18 : 24 + Math.random() * 18) * (Math.PI / 180)
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 105 + Math.random() * 95,
        life: 0,
        maxLife: 46 + Math.random() * 26,
        warm: Math.random() < 0.38,
      })
    }

    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${ratio})`
      }
    }

    const resize = () => {
      const nextWidth = window.innerWidth
      const nextHeight = window.innerHeight
      // Ignore mobile address-bar tiny vertical resizes after initial mount so scrolling stays buttery smooth
      if (hasInitialized && isCoarse && Math.abs(nextWidth - width) < 4 && Math.abs(nextHeight - height) < 120) {
        return
      }
      hasInitialized = true
      width = nextWidth
      height = nextHeight
      dpr = Math.min(window.devicePixelRatio || 1, width < 640 ? 1.25 : 1.75)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initScene()
      updateProgress()
      if (reducedMotion) drawFrame(0)
    }

    const drawFrame = (time) => {
      const tSec = time * 0.001

      const targetNx = pointer.active ? (pointer.x / width) * 2 - 1 : 0
      const targetNy = pointer.active ? (pointer.y / height) * 2 - 1 : 0
      smoothPointer.x += (targetNx - smoothPointer.x) * 0.045
      smoothPointer.y += (targetNy - smoothPointer.y) * 0.045
      smoothScroll += (scrollY - smoothScroll) * 0.055

      const docHeight = Math.max(1, document.documentElement.scrollHeight - height)
      const scrollRatio = Math.min(1, Math.max(0, smoothScroll / docHeight))

      if (!reducedMotion) {
        galaxySpin -= 0.00125
        sgrSpin -= 0.0029
      }
      const galaxyDeg = (galaxySpin * 180) / Math.PI
      const sgrDeg = (sgrSpin * 180) / Math.PI
      const zoom = reducedMotion ? 1 : 1 + scrollRatio * 0.14

      const shiftX = -smoothPointer.x * 16
      const shiftY = -smoothPointer.y * 12

      if (galaxyBoxRef.current) {
        galaxyBoxRef.current.style.transform = `translate3d(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px), 0) scale(${zoom}) rotate(${galaxyDeg}deg)`
      }
      if (sgrBoxRef.current) {
        sgrBoxRef.current.style.transform = `translate3d(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px), 0) scale(${zoom}) rotate(${sgrDeg}deg)`
      }
      if (shadowRef.current) {
        shadowRef.current.style.transform = `translate3d(calc(-50% + ${shiftX}px), calc(-50% + ${shiftY}px), 0) scale(${zoom})`
      }

      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.5 + shiftX
      const cy = height * 0.5 + shiftY
      const curBh = bhRadius * zoom
      const baseSprites = isDark ? darkStarSprites : lightStarSprites
      const heroSprites = isDark ? darkHeroSprites : lightHeroSprites
      const modeScale = isDark ? 1 : 0.78

      // 1. Calm deep outer cosmos PSF stars
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i]
        const sx = s.x - smoothPointer.x * 9
        const sy = ((s.y - smoothScroll * 0.03) % height + height) % height
        if (Math.hypot(sx - cx, sy - cy) < curBh * 1.15) continue

        const shimmer = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(tSec * s.twSpeed + s.phase)
        ctx.globalAlpha = s.alpha * shimmer * (isDark ? 0.92 : 0.68)
        const sprite = s.isHero ? heroSprites[s.colorIdx] : baseSprites[s.colorIdx]
        const sz = s.spriteSize
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)
      }

      // 2. Live orbiting Milky Way PSF stars + interactive cursor constellation capture
      const nearCursor = []
      const cursorRadius = 155
      for (let i = 0; i < orbitStars.length; i++) {
        const s = orbitStars[i]
        if (!reducedMotion) s.angle += s.speed

        const rNow = s.r * zoom
        const sx = cx + Math.cos(s.angle) * rNow
        const sy = cy + Math.sin(s.angle) * rNow

        if (sx < -28 || sx > width + 28 || sy < -28 || sy > height + 28) continue
        if (rNow < curBh * 1.25) continue

        let rippleBoost = 0
        if (ripples.length > 0) {
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k]
            const rd = Math.hypot(sx - rp.x, sy - rp.y)
            if (Math.abs(rd - rp.radius) < 34) {
              rippleBoost = Math.max(rippleBoost, rp.alpha * 0.42)
            }
          }
        }

        const shimmer = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(tSec * s.twSpeed + s.phase)
        ctx.globalAlpha = Math.min(1, s.alpha * shimmer * modeScale + rippleBoost)
        const sprite = s.isHero ? heroSprites[s.colorIdx] : baseSprites[s.colorIdx]
        const sz = s.spriteSize + rippleBoost * 3.5
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)

        if (!isCoarse && pointer.active && nearCursor.length < 18) {
          const cd = Math.hypot(sx - pointer.x, sy - pointer.y)
          if (cd < cursorRadius) {
            nearCursor.push({ x: sx, y: sy, cd })
          }
        }
      }
      ctx.globalAlpha = 1

      // Delicate desktop cursor constellation lines connecting nearest stars
      if (!isCoarse && nearCursor.length > 1) {
        const count = nearCursor.length
        for (let i = 0; i < count; i++) {
          const a = nearCursor[i]
          const pStrength = 1 - a.cd / cursorRadius
          ctx.beginPath()
          ctx.moveTo(pointer.x, pointer.y)
          ctx.lineTo(a.x, a.y)
          ctx.strokeStyle = isDark
            ? `rgba(186, 230, 253, ${pStrength * 0.16})`
            : `rgba(30, 64, 175, ${pStrength * 0.12})`
          ctx.lineWidth = 0.7
          ctx.stroke()

          for (let j = i + 1; j < count; j++) {
            const b = nearCursor[j]
            const dist = Math.hypot(a.x - b.x, a.y - b.y)
            if (dist < 105) {
              const link = (1 - dist / 105) * pStrength
              ctx.beginPath()
              ctx.moveTo(a.x, a.y)
              ctx.lineTo(b.x, b.y)
              ctx.strokeStyle = isDark
                ? `rgba(255, 240, 204, ${link * 0.22})`
                : `rgba(79, 70, 229, ${link * 0.15})`
              ctx.lineWidth = 0.65
              ctx.stroke()
            }
          }
        }
      }

      // 2B. Steady swirling accretion plasma wisps spiraling silently into Sagittarius A*
      ctx.save()
      ctx.translate(cx, cy)
      for (let i = 0; i < accretionWisps.length; i++) {
        const w = accretionWisps[i]
        if (!reducedMotion) {
          const grav = 1 + Math.pow(bhRadius / Math.max(w.r, bhRadius), 1.55) * 1.9
          w.angle += w.speed
          w.r -= w.pull * grav
          if (w.r < bhRadius * 0.96) {
            w.r = bhRadius * (2.6 + Math.random() * 1.05)
            w.angle = Math.random() * Math.PI * 2
          }
        }
        const pr = w.r * zoom
        const fadeEdge = Math.min(1, (w.r - bhRadius * 0.96) / (bhRadius * 0.36))
        const a = w.alpha * fadeEdge * (isDark ? 1 : 0.45)
        if (a <= 0.01) continue

        ctx.beginPath()
        ctx.arc(0, 0, pr, w.angle, w.angle + w.arcLen)
        ctx.strokeStyle = isDark
          ? (w.temp < 0.42
              ? `rgba(255, 236, 190, ${a})`
              : w.temp < 0.8
                ? `rgba(245, 168, 66, ${a})`
                : `rgba(194, 78, 22, ${a})`)
          : `rgba(180, 83, 9, ${a})`
        ctx.lineWidth = w.width * zoom
        ctx.lineCap = 'round'
        ctx.stroke()
      }
      ctx.restore()

      // 3. Stars silently spiraling into Sagittarius A* (gravitational redshift fade, ZERO flash)
      for (let i = 0; i < fallingStars.length; i++) {
        const st = fallingStars[i]
        if (!reducedMotion) {
          const gravBoost = 1 + Math.pow((bhRadius * 1.45) / Math.max(st.r, bhRadius * 0.85), 2.05)
          st.angle -= 0.008 * gravBoost
          st.r -= st.radialSpeed * gravBoost * 0.46

          if (st.r <= bhRadius * 0.96) {
            Object.assign(st, createFallingStar(false))
            continue
          }
        }

        const rNow = st.r * zoom
        const sx = cx + Math.cos(st.angle) * rNow
        const sy = cy + Math.sin(st.angle) * rNow

        if (!reducedMotion) {
          st.trail.push({ x: sx, y: sy })
          if (st.trail.length > 16) st.trail.shift()
        }

        const proximity = Math.max(0, Math.min(1, (st.r - bhRadius * 0.96) / (bhRadius * 2.6)))
        const fadeIntoDark = Math.max(0, Math.min(1, (st.r - bhRadius * 0.96) / (bhRadius * 0.55)))
        const heat = 1 - proximity

        if (st.trail.length > 1) {
          for (let t = 1; t < st.trail.length; t++) {
            const p0 = st.trail[t - 1]
            const p1 = st.trail[t]
            const f = t / st.trail.length
            ctx.beginPath()
            ctx.moveTo(p0.x, p0.y)
            ctx.lineTo(p1.x, p1.y)
            ctx.strokeStyle = isDark
              ? `rgba(${heat > 0.45 ? '234, 138, 62' : '255, 240, 204'}, ${f * fadeIntoDark * (0.34 + heat * 0.34)})`
              : `rgba(${heat > 0.45 ? '180, 83, 9' : '30, 64, 175'}, ${f * fadeIntoDark * (0.42 + heat * 0.3)})`
            ctx.lineWidth = Math.max(0.6, (0.9 + heat * 1.1) * f)
            ctx.lineCap = 'round'
            ctx.stroke()
          }
        }

        ctx.globalAlpha = fadeIntoDark * (isDark ? 0.95 : 0.86)
        const sprite = baseSprites[heat > 0.5 ? 4 : st.colorIdx]
        const sz = st.size * (1.2 + proximity * 0.8)
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)
      }
      ctx.globalAlpha = 1

      // 4. Celestial tap/click shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.radius += 4.8
        rp.alpha *= 0.966
        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2)
        ctx.strokeStyle = isDark
          ? `rgba(245, 214, 152, ${rp.alpha * 0.24})`
          : `rgba(30, 64, 175, ${rp.alpha * 0.20})`
        ctx.lineWidth = 1.15
        ctx.stroke()
      }

      // 5. Graceful bidirectional shooting stars in outer cosmos
      if (!reducedMotion && time >= nextMeteorAt) {
        spawnMeteor()
        nextMeteorAt = time + 3200 + Math.random() * 4000
      }

      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i]
        m.x += m.vx
        m.y += m.vy
        m.life += 1
        if (m.life >= m.maxLife || m.x < -220 || m.y > height + 220) {
          meteors.splice(i, 1)
          continue
        }
        const progress = m.life / m.maxLife
        const fade = Math.sin(progress * Math.PI)
        const mag = Math.hypot(m.vx, m.vy)
        const tx = m.x - (m.vx / mag) * m.len
        const ty = m.y - (m.vy / mag) * m.len

        const tailRgb = isDark
          ? (m.warm ? '254, 240, 138' : '186, 230, 253')
          : '2, 132, 199'
        const grad = ctx.createLinearGradient(tx, ty, m.x, m.y)
        grad.addColorStop(0, `rgba(${tailRgb}, 0)`)
        grad.addColorStop(0.72, `rgba(${tailRgb}, ${fade * (isDark ? 0.36 : 0.38)})`)
        grad.addColorStop(1, `rgba(${isDark ? '255, 255, 255' : '30, 64, 175'}, ${fade * (isDark ? 0.88 : 0.72)})`)

        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(m.x, m.y)
        ctx.strokeStyle = grad
        ctx.lineWidth = isDark ? 1.75 : 1.25
        ctx.lineCap = 'round'
        ctx.stroke()

        // Soft glowing meteor head spark
        const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 4.5)
        headGlow.addColorStop(0, `rgba(${isDark ? '255, 255, 255' : '30, 64, 175'}, ${fade * (isDark ? 0.85 : 0.55)})`)
        headGlow.addColorStop(1, `rgba(${tailRgb}, 0)`)
        ctx.fillStyle = headGlow
        ctx.beginPath()
        ctx.arc(m.x, m.y, 4.5, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const loop = (time) => {
      if (isPaused || reducedMotion) return
      drawFrame(time)
      rafId = requestAnimationFrame(loop)
    }

    const handleMouseMove = (e) => {
      pointer.x = e.clientX
      pointer.y = e.clientY
      pointer.active = true
    }

    const handleMouseLeave = () => {
      pointer.active = false
    }

    const handleScroll = () => {
      scrollY = window.scrollY
      updateProgress()
    }

    const handleClick = (e) => {
      if (reducedMotion) return
      const target = e.target
      if (target && target.closest && target.closest('a, button, input, textarea, canvas, [role="button"]')) {
        return
      }
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 8,
        maxRadius: Math.min(380, width * 0.42),
        alpha: 0.78,
      })
    }

    const handleVisibility = () => {
      isPaused = document.hidden
      if (!isPaused && !reducedMotion) {
        if (rafId) cancelAnimationFrame(rafId)
        rafId = requestAnimationFrame(loop)
      } else if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }

    const themeObserver = new MutationObserver(() => {
      isDark = document.documentElement.classList.contains('dark')
      if (reducedMotion) drawFrame(0)
    })
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })

    resize()
    if (!reducedMotion && !isPaused) {
      rafId = requestAnimationFrame(loop)
    }

    window.addEventListener('resize', resize, { passive: true })
    window.addEventListener('scroll', handleScroll, { passive: true })
    window.addEventListener('click', handleClick, { passive: true })
    if (!isCoarse) {
      window.addEventListener('mousemove', handleMouseMove, { passive: true })
      document.addEventListener('mouseleave', handleMouseLeave)
    }
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      themeObserver.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', handleScroll)
      window.removeEventListener('click', handleClick)
      if (!isCoarse) {
        window.removeEventListener('mousemove', handleMouseMove)
        document.removeEventListener('mouseleave', handleMouseLeave)
      }
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return (
    <>
      {/* Sleek Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] pointer-events-none z-[60]"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-amber-300 via-sky-400 to-indigo-500 opacity-90"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <div aria-hidden="true" className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#f6f8fc] dark:bg-[#000000]">
        {/* Layer 1: Real 1:1 Top-Down NASA Milky Way Photograph rotating cleanly 360° forever */}
        <div
          ref={galaxyBoxRef}
          className="absolute top-1/2 left-1/2 will-change-transform origin-center mix-blend-multiply dark:mix-blend-normal"
          style={{
            width: '1100px',
            height: '1100px',
            transform: 'translate3d(-50%, -50%, 0)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 36%, rgba(0,0,0,0.72) 45%, transparent 51%)',
            maskImage: 'radial-gradient(circle at 50% 50%, #000 36%, rgba(0,0,0,0.72) 45%, transparent 51%)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/milky-way-bg.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain opacity-[0.68] dark:opacity-[0.94] [filter:invert(1)_hue-rotate(180deg)_saturate(1.25)_contrast(1.08)] dark:[filter:none] select-none transition-opacity duration-500"
            draggable={false}
          />
        </div>

        {/* Layer 2: Real EHT-Style Sagittarius A* Supermassive Black Hole plasma (ZERO blinking!) */}
        <div
          ref={sgrBoxRef}
          className="absolute top-1/2 left-1/2 will-change-transform origin-center mix-blend-multiply dark:mix-blend-screen"
          style={{
            width: '210px',
            height: '210px',
            transform: 'translate3d(-50%, -50%, 0)',
            WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 28%, rgba(0,0,0,0.85) 36%, transparent 50%)',
            maskImage: 'radial-gradient(circle at 50% 50%, #000 28%, rgba(0,0,0,0.85) 36%, transparent 50%)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/sgr-a-star.jpg"
            alt=""
            loading="eager"
            decoding="async"
            className="w-full h-full object-contain opacity-[0.82] dark:opacity-[0.98] [filter:invert(1)_hue-rotate(180deg)_saturate(1.4)_contrast(1.15)] dark:[filter:none] select-none transition-opacity duration-500"
            draggable={false}
          />
        </div>

        {/* Layer 2B: True Pitch-Black Event Horizon Shadow */}
        <div
          ref={shadowRef}
          className="absolute top-1/2 left-1/2 rounded-full will-change-transform origin-center"
          style={{
            width: '66px',
            height: '66px',
            transform: 'translate3d(-50%, -50%, 0)',
            background:
              'radial-gradient(circle at 50% 50%, #050811 0%, #050811 82%, rgba(5,8,17,0.72) 94%, transparent 100%)',
          }}
        />

        {/* Light Mode airy veil — keeps rotating Milky Way & Sgr A* unmistakably vivid while text stays sharp */}
        <div
          className="absolute inset-0 pointer-events-none dark:hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(246,248,252,0.06) 0%, rgba(246,248,252,0.22) 64%, rgba(246,248,252,0.48) 100%)',
          }}
        />
        {/* Dark Mode subtle outer vignette — keeps Milky Way & Sagittarius A* vivid */}
        <div
          className="hidden dark:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.0) 0%, rgba(0,0,0,0.18) 58%, rgba(0,0,0,0.68) 100%)',
          }}
        />

        {/* Layer 3: Photorealistic Gaussian PSF Stars & Shooting Stars */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </>
  )
}

export default AmbientBackground
