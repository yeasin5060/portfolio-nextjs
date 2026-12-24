'use client'

import React, { useEffect, useRef } from 'react'

/**
 * AmbientBackground - Photorealistic Milky Way & Gargantua Black Hole
 * Combines:
 * 1. Real Hubble/JWST-style Milky Way + Gargantua Black Hole astrophotography (public/milky-way-bg.jpg)
 *    with slow cinematic rotation/zoom, smooth mouse 3D parallax, and scroll-linked depth drift
 * 2. Live High-DPI HTML5 Canvas star overlay:
 *    - 1,100+ sparkling stars orbiting directly along the photo's spiral arms (-14° tilted plane)
 *    - Swirling luminous golden-white accretion particles circling the exact central Event Horizon
 *    - Twinkling deep-field stars with delicate 4-point diffraction flares on bright hero stars
 *    - Rare graceful shooting stars (meteors) & subtle click celestial shockwave ripples
 * 3. Carefully balanced readability veil for crisp typography & cards in both Dark & Light modes
 * 4. Sleek 2px top scroll progress bar
 */
const AmbientBackground = () => {
  const galaxyLayerRef = useRef(null)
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
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let isDark = document.documentElement.classList.contains('dark')
    let rafId = null
    let isPaused = document.hidden

    const pointer = { x: width * 0.5, y: height * 0.5, active: false }
    const smoothPointer = { x: 0, y: 0 } // normalized -1..1
    let scrollY = window.scrollY
    let smoothScroll = scrollY

    const DARK_STAR_COLORS = [
      '255, 250, 238', // warm champagne core star
      '219, 234, 254', // ice blue spiral star
      '147, 197, 253', // young sapphire O/B star
      '254, 240, 138', // golden giant
      '244, 180, 210', // faint H-II pink tint
      '255, 255, 255', // crisp white pinpoint
    ]

    const LIGHT_STAR_COLORS = [
      '30, 41, 59',
      '2, 132, 199',
      '79, 70, 229',
      '180, 83, 9',
      '71, 85, 105',
      '51, 65, 85',
    ]

    let bgStars = []
    let orbitStars = []
    let accretionDust = []
    let meteors = []
    let ripples = []
    let nextMeteorAt = performance.now() + 2600 + Math.random() * 3200

    let bhRadius = 56
    let maxRadius = 640

    const initParticles = () => {
      const minDim = Math.min(width, height)
      // Align closely with the photograph's central black hole & spiral disk proportions
      bhRadius = Math.max(36, Math.min(72, minDim * 0.08))
      maxRadius = Math.max(width, height) * 0.62

      const isMobile = width < 640
      const isTablet = width < 1024

      // 1. Twinkling outer deep-field stars
      const bgCount = isMobile ? 110 : isTablet ? 190 : 280
      bgStars = Array.from({ length: bgCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.45 + Math.random() * 1.1,
        alpha: 0.25 + Math.random() * 0.6,
        twSpeed: 0.8 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
        colorIdx: Math.floor(Math.random() * DARK_STAR_COLORS.length),
        isSpark: Math.random() < 0.08,
      }))

      // 2. Live sparkling stars orbiting along the real Milky Way photograph's spiral arms
      const oCount = isMobile ? 360 : isTablet ? 680 : 1080
      orbitStars = Array.from({ length: oCount }, (_, idx) => {
        const u = Math.pow(Math.random(), 1.32)
        const r = bhRadius * 1.25 + u * (maxRadius - bhRadius * 1.25)
        const normR = (r - bhRadius) / Math.max(1, maxRadius - bhRadius)
        const armIdx = idx % 2
        const twist = Math.log(Math.max(r / minDim, 0.05)) * 2.55
        const scatter = (Math.random() - 0.5 + (Math.random() - 0.5)) * (0.35 + normR * 0.78)
        const angle = (armIdx * Math.PI) + twist + scatter

        // Differential Keplerian-like rotation: inner orbits noticeably faster
        const speed = (0.0018 / Math.pow(normR + 0.18, 0.72)) * (0.78 + Math.random() * 0.45)
        const isBright = Math.random() < 0.05

        let colorIdx
        if (normR < 0.24) colorIdx = Math.random() < 0.65 ? 3 : 0
        else if (normR < 0.62) colorIdx = Math.random() < 0.14 ? 4 : Math.floor(Math.random() * 3)
        else colorIdx = Math.random() < 0.55 ? 2 : 5

        return {
          r,
          normR,
          angle,
          speed,
          size: isBright ? 1.4 + Math.random() * 0.9 : 0.45 + Math.random() * 1.0,
          alpha: isBright ? 0.8 + Math.random() * 0.2 : (0.28 + Math.random() * 0.55) * (1 - normR * 0.35),
          colorIdx,
          isBright,
          twSpeed: 1.1 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2,
        }
      })

      // 3. Swirling luminous golden-white plasma dust circling the photograph's Black Hole
      const dCount = isMobile ? 120 : isTablet ? 220 : 320
      accretionDust = Array.from({ length: dCount }, () => {
        const u = Math.pow(Math.random(), 1.1)
        const r = bhRadius * 0.98 + u * (bhRadius * 1.75)
        const normD = (r - bhRadius * 0.98) / Math.max(1, bhRadius * 1.75)
        return {
          r,
          normD,
          angle: Math.random() * Math.PI * 2,
          speed: (0.0085 / Math.pow(normD + 0.22, 0.85)) * (0.85 + Math.random() * 0.3),
          size: 0.7 + Math.random() * 1.3 * (1 - normD * 0.35),
          alpha: (0.35 + Math.random() * 0.55) * (1 - normD * 0.55),
          yJitter: (Math.random() - 0.5) * 4.5,
        }
      })

      meteors = []
      ripples = []
    }

    const spawnMeteor = () => {
      const startX = width * (0.14 + Math.random() * 0.82)
      const startY = -24 + Math.random() * (height * 0.28)
      const speed = 8.5 + Math.random() * 5
      const angle = (142 + Math.random() * 14) * (Math.PI / 180)
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 105 + Math.random() * 95,
        life: 0,
        maxLife: 44 + Math.random() * 24,
        warm: Math.random() < 0.35,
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
      width = window.innerWidth
      height = window.innerHeight
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      initParticles()
      updateProgress()
      if (reducedMotion) drawFrame(0)
    }

    const drawDiffractionSpike = (x, y, size, rgb, alpha) => {
      const arm = size * 5.0
      ctx.lineWidth = 0.75
      const hg = ctx.createLinearGradient(x - arm, y, x + arm, y)
      hg.addColorStop(0, `rgba(${rgb}, 0)`)
      hg.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.8})`)
      hg.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.strokeStyle = hg
      ctx.beginPath()
      ctx.moveTo(x - arm, y)
      ctx.lineTo(x + arm, y)
      ctx.stroke()

      const vg = ctx.createLinearGradient(x, y - arm, x, y + arm)
      vg.addColorStop(0, `rgba(${rgb}, 0)`)
      vg.addColorStop(0.5, `rgba(${rgb}, ${alpha * 0.8})`)
      vg.addColorStop(1, `rgba(${rgb}, 0)`)
      ctx.strokeStyle = vg
      ctx.beginPath()
      ctx.moveTo(x, y - arm)
      ctx.lineTo(x, y + arm)
      ctx.stroke()
    }

    const drawFrame = (time) => {
      const tSec = time * 0.001

      // Smoothly interpolate pointer & scroll camera
      const targetNx = pointer.active ? (pointer.x / width) * 2 - 1 : 0
      const targetNy = pointer.active ? (pointer.y / height) * 2 - 1 : 0
      smoothPointer.x += (targetNx - smoothPointer.x) * 0.04
      smoothPointer.y += (targetNy - smoothPointer.y) * 0.04
      smoothScroll += (scrollY - smoothScroll) * 0.055

      const docHeight = Math.max(1, document.documentElement.scrollHeight - height)
      const scrollRatio = Math.min(1, Math.max(0, smoothScroll / docHeight))

      // Subtle living camera drift on the real Milky Way photograph
      const shiftX = -smoothPointer.x * 20
      const shiftY = -smoothPointer.y * 14
      const imgRotate = reducedMotion ? 0 : Math.sin(tSec * 0.08) * 1.4 + scrollRatio * 4.5 + smoothPointer.x * 1.2
      const imgScale = reducedMotion ? 1.12 : 1.14 + scrollRatio * 0.1 + Math.sin(tSec * 0.12) * 0.025

      if (galaxyLayerRef.current) {
        galaxyLayerRef.current.style.transform = `translate3d(${shiftX}px, ${shiftY}px, 0) scale(${imgScale}) rotate(${imgRotate}deg)`
      }

      ctx.clearRect(0, 0, width, height)

      const cx = width * 0.5 + shiftX
      const cy = height * 0.5 + shiftY
      // Match photograph's tilted diagonal ellipse (-14° in Y-down screen space)
      const bank = (-14 + imgRotate) * (Math.PI / 180)
      const tilt = 0.44
      const zoom = imgScale / 1.14
      const cosB = Math.cos(bank)
      const sinB = Math.sin(bank)

      const palette = isDark ? DARK_STAR_COLORS : LIGHT_STAR_COLORS
      const modeScale = isDark ? 1 : 0.34

      // 1. Twinkling outer deep-field stars
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i]
        const sx = s.x - smoothPointer.x * 10
        const sy = ((s.y - smoothScroll * 0.03) % height + height) % height
        if (Math.hypot(sx - cx, sy - cy) < bhRadius * 0.72) continue

        const tw = reducedMotion ? 1 : 0.45 + 0.55 * Math.sin(tSec * s.twSpeed + s.phase)
        const a = s.alpha * tw * (isDark ? 0.92 : 0.28)
        const rgb = palette[s.colorIdx]
        ctx.fillStyle = `rgba(${rgb}, ${a})`

        if (s.isSpark && isDark) {
          ctx.beginPath()
          ctx.arc(sx, sy, s.r + 0.45, 0, Math.PI * 2)
          ctx.fill()
          if (a > 0.48) drawDiffractionSpike(sx, sy, s.r + 0.25, rgb, a * 0.75)
        } else {
          ctx.fillRect(sx, sy, s.r, s.r)
        }
      }

      // 2. Live sparkling stars orbiting along the real Milky Way spiral arms
      for (let i = 0; i < orbitStars.length; i++) {
        const s = orbitStars[i]
        if (!reducedMotion) s.angle += s.speed

        const lx = Math.cos(s.angle) * s.r * zoom
        const ly = Math.sin(s.angle) * s.r * tilt * zoom
        const sx = cx + (lx * cosB - ly * sinB)
        const sy = cy + (lx * sinB + ly * cosB)

        if (sx < -24 || sx > width + 24 || sy < -24 || sy > height + 24) continue

        let rippleBoost = 0
        if (ripples.length > 0) {
          for (let k = 0; k < ripples.length; k++) {
            const rp = ripples[k]
            const rd = Math.hypot(sx - rp.x, sy - rp.y)
            if (Math.abs(rd - rp.radius) < 34) {
              rippleBoost = Math.max(rippleBoost, rp.alpha * 0.65)
            }
          }
        }

        const tw = reducedMotion ? 1 : 0.52 + 0.48 * Math.sin(tSec * s.twSpeed + s.phase)
        const a = Math.min(1, (s.alpha * tw + rippleBoost) * modeScale)
        const rgb = palette[s.colorIdx]

        if (s.isBright || rippleBoost > 0.25) {
          const rNow = s.size + rippleBoost * 0.8
          ctx.beginPath()
          ctx.arc(sx, sy, rNow, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${rgb}, ${a})`
          ctx.fill()
          if (isDark && s.isBright && a > 0.5) {
            drawDiffractionSpike(sx, sy, rNow, rgb, a * 0.8)
          }
        } else {
          ctx.fillStyle = `rgba(${rgb}, ${a})`
          ctx.fillRect(sx, sy, s.size, s.size)
        }
      }

      // 3. Swirling luminous golden-white plasma dust circling the real Event Horizon
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(bank)
      for (let i = 0; i < accretionDust.length; i++) {
        const p = accretionDust[i]
        if (!reducedMotion) p.angle += p.speed
        const cosA = Math.cos(p.angle)
        const sinA = Math.sin(p.angle)
        // Skip dust behind the dark circular Event Horizon shadow
        const px = cosA * p.r * zoom
        const py = sinA * p.r * 0.34 * zoom + p.yJitter * 0.4
        if (sinA < 0 && Math.hypot(px, py) < bhRadius * 0.72 * zoom) continue

        const doppler = 0.72 + (cosA < 0 ? 0.35 * -cosA : -0.15 * cosA)
        const a = Math.min(1, p.alpha * doppler * (isDark ? 0.82 : 0.24))
        ctx.fillStyle = isDark
          ? `rgba(255, 240, 196, ${a})`
          : `rgba(180, 83, 9, ${a})`
        ctx.beginPath()
        ctx.arc(px, py, p.size, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.restore()

      // 4. Click celestial shockwave ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i]
        rp.radius += 5.4
        rp.alpha *= 0.966
        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2)
        ctx.strokeStyle = isDark
          ? `rgba(254, 240, 138, ${rp.alpha * 0.32})`
          : `rgba(2, 132, 199, ${rp.alpha * 0.22})`
        ctx.lineWidth = 1.25
        ctx.stroke()
      }

      // 5. Graceful rare shooting stars
      if (!reducedMotion && time >= nextMeteorAt) {
        spawnMeteor()
        nextMeteorAt = time + 3600 + Math.random() * 4400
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
        grad.addColorStop(0.72, `rgba(${tailRgb}, ${fade * (isDark ? 0.42 : 0.18)})`)
        grad.addColorStop(1, `rgba(${isDark ? '255, 255, 255' : '14, 165, 233'}, ${fade * (isDark ? 0.96 : 0.45)})`)

        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(m.x, m.y)
        ctx.strokeStyle = grad
        ctx.lineWidth = isDark ? 1.9 : 1.3
        ctx.lineCap = 'round'
        ctx.stroke()

        const headGlow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, 5.5)
        headGlow.addColorStop(0, `rgba(${isDark ? '255, 255, 255' : '2, 132, 199'}, ${fade * (isDark ? 0.95 : 0.4)})`)
        headGlow.addColorStop(1, `rgba(${tailRgb}, 0)`)
        ctx.fillStyle = headGlow
        ctx.beginPath()
        ctx.arc(m.x, m.y, 5.5, 0, Math.PI * 2)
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
        maxRadius: Math.min(440, width * 0.44),
        alpha: 0.9,
      })
    }

    const handleScroll = () => {
      scrollY = window.scrollY
      updateProgress()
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

      <div aria-hidden="true" className="fixed inset-0 pointer-events-none -z-10 overflow-hidden bg-[#f6f8fc] dark:bg-[#020308]">
        {/* Layer 1: Real Photorealistic Hubble/JWST Milky Way + Gargantua Black Hole */}
        <div
          ref={galaxyLayerRef}
          className="absolute inset-0 will-change-transform origin-center"
          style={{ transform: 'scale(1.14)' }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/milky-way-bg.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-[0.18] dark:opacity-[0.88] select-none transition-opacity duration-500"
            draggable={false}
          />
        </div>

        {/* Readability & Seamless Edge Vignette Overlay */}
        <div
          className="absolute inset-0 pointer-events-none dark:hidden"
          style={{
            background:
              'radial-gradient(ellipse 75% 70% at 50% 50%, rgba(247,249,252,0.55) 0%, rgba(244,247,252,0.82) 72%, rgba(246,248,252,0.95) 100%)',
          }}
        />
        <div
          className="hidden dark:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 78% 74% at 50% 50%, rgba(2,3,8,0.18) 0%, rgba(2,3,8,0.44) 68%, rgba(2,3,8,0.78) 100%)',
          }}
        />

        {/* Layer 2: Live Orbiting Milky Way Stars, Swirling Accretion Dust, Meteors & Click Ripples */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </>
  )
}

export default AmbientBackground
