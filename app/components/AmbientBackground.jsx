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
 * Deterministic fast value noise for rich procedural NASA-style planet textures.
 */
function hash2(x, y, seed) {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

function noise2(x, y, seed) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const a = hash2(ix, iy, seed)
  const b = hash2(ix + 1, iy, seed)
  const c = hash2(ix, iy + 1, seed)
  const d = hash2(ix + 1, iy + 1, seed)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}

function fbm2(x, y, seed) {
  let v = 0
  let amp = 0.5
  let freq = 1
  for (let i = 0; i < 4; i++) {
    v += amp * noise2(x * freq, y * freq, seed + i * 19.3)
    freq *= 2.02
    amp *= 0.5
  }
  return v
}

/**
 * Generates a soft circular Gaussian PSF star sprite for photorealistic pinpoint stars
 * (no blocky square pixels, ultra-fast drawImage at 60fps).
 */
function createStarSprite(rgb, withSpikes = false) {
  const size = withSpikes ? 64 : 24
  const half = size / 2
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return off

  const [r, g, b] = rgb
  const grad = octx.createRadialGradient(half, half, 0, half, half, half * (withSpikes ? 0.58 : 0.92))
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)')
  grad.addColorStop(0.18, `rgba(${r}, ${g}, ${b}, 0.95)`)
  grad.addColorStop(0.45, `rgba(${r}, ${g}, ${b}, 0.28)`)
  grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`)

  octx.fillStyle = grad
  octx.beginPath()
  octx.arc(half, half, half, 0, Math.PI * 2)
  octx.fill()

  // Delicate optical 4-point diffraction spikes for bright foreground stars
  if (withSpikes) {
    const drawArm = (x0, y0, x1, y1) => {
      const lg = octx.createLinearGradient(x0, y0, x1, y1)
      lg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0)`)
      lg.addColorStop(0.5, 'rgba(255, 255, 255, 0.72)')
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
 * Generates a high-DPI textured astronomical planet surface sprite (rendered once on startup).
 * Supports: jupiter, saturn, earth, mars, neptune, moon
 */
function createPlanetTexture(kind) {
  const size = 96
  const half = size / 2
  const r = half - 2
  const off = document.createElement('canvas')
  off.width = size
  off.height = size
  const octx = off.getContext('2d')
  if (!octx) return off

  const imgData = octx.createImageData(size, size)
  const data = imgData.data
  const seed = kind.charCodeAt(0) * 1.7 + kind.charCodeAt(1) * 3.1

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const nx = (px - half) / r
      const ny = (py - half) / r
      const d2 = nx * nx + ny * ny
      if (d2 > 1) continue

      const nz = Math.sqrt(Math.max(0, 1 - d2))
      // Spherical UV approximation
      const lat = Math.asin(Math.max(-1, Math.min(1, ny))) / Math.PI + 0.5
      const lon = Math.atan2(nx, nz) / Math.PI + 0.5

      let cr = 180
      let cg = 180
      let cb = 180

      if (kind === 'jupiter') {
        const turb = (fbm2(lon * 5, lat * 12, seed) - 0.5) * 0.14
        const band = Math.sin((lat + turb) * 28) * 0.5 + 0.5
        const detail = fbm2(lon * 8 + turb * 3, lat * 18, seed + 7)
        // Blend rich cream, warm ochre, burnt sienna & amber bands
        cr = 152 + band * 78 + detail * 24
        cg = 104 + band * 72 + detail * 22
        cb = 72 + band * 52 + detail * 16
        // Subtle Great Red Spot storm oval
        const dx = (lon - 0.58) / 0.11
        const dy = (lat - 0.62) / 0.055
        const spot = Math.exp(-(dx * dx + dy * dy))
        cr = cr * (1 - spot * 0.65) + 196 * spot * 0.65
        cg = cg * (1 - spot * 0.65) + 84 * spot * 0.65
        cb = cb * (1 - spot * 0.65) + 52 * spot * 0.65
      } else if (kind === 'saturn') {
        const turb = (fbm2(lon * 4, lat * 10, seed) - 0.5) * 0.06
        const band = Math.sin((lat + turb) * 22) * 0.5 + 0.5
        const polar = Math.abs(lat - 0.5) * 2
        cr = 198 + band * 34 - polar * 28
        cg = 178 + band * 28 - polar * 24
        cb = 132 + band * 22 - polar * 18
      } else if (kind === 'earth') {
        const cont = fbm2(lon * 4.2, lat * 3.8, seed)
        const clouds = Math.max(0, fbm2(lon * 6.5 + 3.2, lat * 5.5, seed + 17) - 0.54) * 2.2
        const ice = Math.abs(lat - 0.5) > 0.41
        if (ice) {
          cr = 232; cg = 240; cb = 248
        } else if (cont > 0.52) {
          const elev = Math.min(1, (cont - 0.52) * 4.2)
          cr = 44 + elev * 112
          cg = 112 + elev * 58
          cb = 58 + elev * 32
        } else {
          const depth = Math.min(1, cont * 1.9)
          cr = 12 + depth * 20
          cg = 52 + depth * 56
          cb = 122 + depth * 72
        }
        // Soft cloud layer
        const cAmt = Math.min(0.88, clouds)
        cr = cr * (1 - cAmt) + 245 * cAmt
        cg = cg * (1 - cAmt) + 249 * cAmt
        cb = cb * (1 - cAmt) + 255 * cAmt
      } else if (kind === 'mars') {
        const terrain = fbm2(lon * 5.5, lat * 5.0, seed)
        const maria = Math.max(0, fbm2(lon * 3.5 + 4, lat * 3.5, seed + 9) - 0.5)
        const cap = Math.abs(lat - 0.5) > 0.44
        if (cap) {
          cr = 236; cg = 228; cb = 220
        } else {
          cr = 166 + terrain * 58 - maria * 56
          cg = 78 + terrain * 36 - maria * 32
          cb = 44 + terrain * 22 - maria * 18
        }
      } else if (kind === 'neptune') {
        const turb = (fbm2(lon * 4.5, lat * 10, seed) - 0.5) * 0.1
        const band = Math.sin((lat + turb) * 16) * 0.5 + 0.5
        const cirrus = Math.max(0, fbm2(lon * 8, lat * 16, seed + 12) - 0.66) * 2.5
        cr = 28 + band * 26 + cirrus * 140
        cg = 76 + band * 52 + cirrus * 150
        cb = 178 + band * 62 + cirrus * 75
      } else {
        // Cratered icy-silver rocky moon
        const base = fbm2(lon * 6, lat * 6, seed)
        const fine = fbm2(lon * 14, lat * 14, seed + 5)
        const shade = 112 + base * 74 + (fine - 0.5) * 34
        cr = shade * 0.98
        cg = shade * 0.99
        cb = shade * 1.03
      }

      // Subtle atmospheric Rayleigh edge scatter on sunlit curve
      const edge = Math.pow(1 - nz, 2.2)
      if (kind === 'earth' || kind === 'neptune') {
        cr += edge * 42
        cg += edge * 92
        cb += edge * 145
      } else if (kind === 'mars') {
        cr += edge * 85
        cg += edge * 36
        cb += edge * 12
      } else if (kind === 'jupiter' || kind === 'saturn') {
        cr += edge * 38
        cg += edge * 28
        cb += edge * 10
      }

      const idx = (py * size + px) * 4
      data[idx] = Math.max(0, Math.min(255, Math.round(cr)))
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(cg)))
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(cb)))
      // Smooth anti-aliased edge
      const dist = Math.sqrt(d2)
      const alpha = dist > 0.96 ? Math.max(0, (1 - dist) / 0.04) : 1
      data[idx + 3] = Math.round(alpha * 255)
    }
  }

  octx.putImageData(imgData, 0, 0)
  return off
}

const PLANET_SPECS = [
  { kind: 'saturn', size: 11.5, ring: true, ringTilt: 0.42, ringOuter: 2.35, atmo: 'rgba(253, 224, 155, 0.32)' },
  { kind: 'jupiter', size: 12.2, ring: false, atmo: 'rgba(251, 191, 114, 0.28)' },
  { kind: 'earth', size: 9.2, ring: false, atmo: 'rgba(96, 165, 250, 0.48)' },
  { kind: 'neptune', size: 9.8, ring: true, ringTilt: -0.35, ringOuter: 1.9, atmo: 'rgba(56, 189, 248, 0.42)' },
  { kind: 'mars', size: 7.8, ring: false, atmo: 'rgba(251, 146, 60, 0.32)' },
  { kind: 'moon', size: 6.2, ring: false, atmo: 'rgba(226, 232, 240, 0.20)' },
]

/**
 * AmbientBackground - Authentic Milky Way, Real Sagittarius A*, & Photorealistic Planets/Stars
 * Features:
 * 1. Real top-down face-on NASA Milky Way photograph (public/milky-way-bg.jpg) smoothly rotating 360°
 * 2. Real Event Horizon Telescope-style Sagittarius A* (public/sgr-a-star.jpg) seamlessly composited
 *    at the center with solid #000000 Event Horizon shadow & ZERO blinking
 * 3. Pre-rendered high-DPI procedural NASA-style textured planets:
 *    - Saturn (multi-gap Cassini rings + back/front depth occlusion around planet!),
 *      Jupiter (swirled bands + Great Red Spot), Earth (continents + oceans + cloud layer + Rayleigh blue rim),
 *      Neptune, Mars, and cratered Exomoon
 *    - Real directional crescent lighting aimed at Sagittarius A* + smooth night-side shadow
 *    - Graceful tidal stretching ("spaghettification") & silent gravitational redshift fade
 * 4. Photorealistic Gaussian PSF stars using Harvard spectral temperatures (O/B/A/F/G/K)
 *    with optical 4-point diffraction spikes on hero stars (NO square pixels, NO harsh blinking)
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

    // Pre-render photorealistic star & planet sprites ONCE (ultra-smooth 60fps!)
    const darkStarSprites = SPECTRAL_COLORS_DARK.map((rgb) => createStarSprite(rgb, false))
    const darkHeroSprites = SPECTRAL_COLORS_DARK.map((rgb) => createStarSprite(rgb, true))
    const lightStarSprites = SPECTRAL_COLORS_LIGHT.map((rgb) => createStarSprite(rgb, false))
    const planetTextures = {}
    for (const spec of PLANET_SPECS) {
      planetTextures[spec.kind] = createPlanetTexture(spec.kind)
    }

    let bgStars = []
    let orbitStars = []
    let fallingStars = []
    let activePlanets = []
    let meteors = []
    let nextMeteorAt = performance.now() + 3600 + Math.random() * 4400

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

    const createPlanetInstance = (specIdx, initialSpread = false) => {
      const spec = PLANET_SPECS[specIdx % PLANET_SPECS.length]
      const outer = Math.min(galaxySize * 0.37, Math.min(width, height) * 0.45)
      const minStart = bhRadius * 2.35
      const startR = initialSpread
        ? minStart + Math.random() * (outer - minStart)
        : outer * (0.86 + Math.random() * 0.16)
      return {
        spec,
        r: startR,
        angle: (specIdx / PLANET_SPECS.length) * Math.PI * 2 + (Math.random() - 0.5) * 0.5,
        radialSpeed: 0.11 + Math.random() * 0.08,
        axialSpin: Math.random() * Math.PI * 2,
        axialSpeed: (0.002 + Math.random() * 0.003) * (Math.random() < 0.5 ? 1 : -1),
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
      const bgCount = isMobile ? 110 : isTablet ? 190 : 280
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
      const oCount = isMobile ? 320 : isTablet ? 600 : 940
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
      const fsCount = isMobile ? 7 : isTablet ? 11 : 15
      fallingStars = Array.from({ length: fsCount }, () => createFallingStar(true))

      // 4. Photorealistic textured planets orbiting & spiraling inward into Sagittarius A*
      const pCount = isMobile ? 3 : PLANET_SPECS.length
      activePlanets = Array.from({ length: pCount }, (_, i) => createPlanetInstance(i, true))

      meteors = []
    }

    const spawnMeteor = () => {
      const startX = width * (0.14 + Math.random() * 0.82)
      const startY = -24 + Math.random() * (height * 0.28)
      const speed = 8.0 + Math.random() * 4.5
      const angle = (142 + Math.random() * 14) * (Math.PI / 180)
      meteors.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        len: 100 + Math.random() * 88,
        life: 0,
        maxLife: 46 + Math.random() * 24,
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
      initScene()
      updateProgress()
      if (reducedMotion) drawFrame(0)
    }

    const drawRingHalf = (pr, outerScale, backHalf, alpha) => {
      const start = backHalf ? Math.PI : 0
      const end = backHalf ? Math.PI * 2 : Math.PI
      // Authentic multi-band translucent planetary rings with Cassini division gap
      const bands = [
        { scale: 1.48, w: pr * 0.16, col: isDark ? `rgba(214, 198, 168, ${0.42 * alpha})` : `rgba(100, 116, 139, ${0.24 * alpha})` },
        { scale: 1.76, w: pr * 0.24, col: isDark ? `rgba(244, 232, 206, ${0.62 * alpha})` : `rgba(71, 85, 105, ${0.34 * alpha})` },
        // Gap = Cassini Division!
        { scale: outerScale * 0.9, w: pr * 0.18, col: isDark ? `rgba(202, 186, 160, ${0.44 * alpha})` : `rgba(100, 116, 139, ${0.26 * alpha})` },
      ]
      for (const b of bands) {
        ctx.beginPath()
        ctx.ellipse(0, 0, pr * b.scale, pr * b.scale * 0.28, 0, start, end)
        ctx.strokeStyle = b.col
        ctx.lineWidth = Math.max(0.7, b.w)
        ctx.stroke()
      }
    }

    const drawRealisticPlanet = (planet, sx, sy, cx, cy, stretchFactor, alpha) => {
      const { spec } = planet
      const tex = planetTextures[spec.kind]
      const angleToCore = Math.atan2(cy - sy, cx - sx)
      const proximity = Math.max(0, Math.min(1, (planet.r - bhRadius * 0.96) / (bhRadius * 2.5)))
      const pr = spec.size * (0.48 + 0.52 * proximity)

      // Smooth gravitational-redshift gas trail behind the planet
      if (planet.trail.length > 2) {
        const tailAlpha = isDark ? (0.24 + (1 - proximity) * 0.28) * alpha : (0.12 + (1 - proximity) * 0.12) * alpha
        for (let t = 1; t < planet.trail.length; t++) {
          const prev = planet.trail[t - 1]
          const curr = planet.trail[t]
          const f = t / planet.trail.length
          ctx.beginPath()
          ctx.moveTo(prev.x, prev.y)
          ctx.lineTo(curr.x, curr.y)
          ctx.strokeStyle = proximity < 0.45
            ? (isDark ? `rgba(217, 95, 24, ${f * tailAlpha})` : `rgba(180, 83, 9, ${f * tailAlpha})`)
            : (isDark ? `rgba(245, 214, 152, ${f * tailAlpha * 0.45})` : `rgba(14, 165, 233, ${f * tailAlpha * 0.45})`)
          ctx.lineWidth = Math.max(0.7, pr * 0.55 * f)
          ctx.lineCap = 'round'
          ctx.stroke()
        }
      }

      ctx.save()
      ctx.globalAlpha = alpha
      ctx.translate(sx, sy)
      ctx.rotate(angleToCore)

      // Subtle authentic spaghettification stretch toward Sagittarius A*
      const stretchX = 1 + stretchFactor * 1.95
      const squashY = Math.max(0.36, 1 / Math.sqrt(stretchX))
      ctx.scale(stretchX, squashY)

      // Atmospheric outer glow halo
      if (isDark) {
        const atmo = ctx.createRadialGradient(0, 0, pr * 0.85, 0, 0, pr * 1.6)
        atmo.addColorStop(0, spec.atmo)
        atmo.addColorStop(1, 'rgba(0, 0, 0, 0)')
        ctx.fillStyle = atmo
        ctx.beginPath()
        ctx.arc(0, 0, pr * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }

      // Back half of planetary ring (drawn behind the globe!)
      if (spec.ring && proximity > 0.22) {
        ctx.save()
        ctx.rotate(spec.ringTilt)
        drawRingHalf(pr, spec.ringOuter, true, Math.min(1, proximity * 1.6))
        ctx.restore()
      }

      // Textured photorealistic globe (clipped to exact circle, rotated gently on axis)
      ctx.save()
      ctx.beginPath()
      ctx.arc(0, 0, pr, 0, Math.PI * 2)
      ctx.clip()

      ctx.save()
      ctx.rotate(planet.axialSpin * 0.35)
      if (tex) {
        ctx.drawImage(tex, -pr * 1.06, -pr * 1.06, pr * 2.12, pr * 2.12)
      }
      ctx.restore()

      // Authentic directional day/night crescent lighting facing Sagittarius A* (+X direction)
      const lightGrad = ctx.createRadialGradient(pr * 0.56, -pr * 0.08, pr * 0.12, -pr * 0.28, 0, pr * 1.38)
      lightGrad.addColorStop(0, 'rgba(255, 248, 224, 0.26)')
      lightGrad.addColorStop(0.45, 'rgba(0, 0, 0, 0.04)')
      lightGrad.addColorStop(0.76, 'rgba(2, 4, 10, 0.62)')
      lightGrad.addColorStop(1, 'rgba(0, 0, 0, 0.90)')
      ctx.fillStyle = lightGrad
      ctx.fillRect(-pr, -pr, pr * 2, pr * 2)

      // Smooth gravitational redshift tint as planet nears the Event Horizon
      if (proximity < 0.45) {
        const red = (1 - proximity / 0.45) * 0.64
        ctx.fillStyle = `rgba(124, 45, 18, ${red})`
        ctx.fillRect(-pr, -pr, pr * 2, pr * 2)
      }
      ctx.restore()

      // Front half of planetary ring (sweeping crisply IN FRONT of the globe!)
      if (spec.ring && proximity > 0.22) {
        ctx.save()
        ctx.rotate(spec.ringTilt)
        drawRingHalf(pr, spec.ringOuter, false, Math.min(1, proximity * 1.6))
        ctx.restore()
      }

      ctx.restore()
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
        galaxySpin -= 0.00105
        sgrSpin -= 0.0024
      }
      const galaxyDeg = (galaxySpin * 180) / Math.PI
      const sgrDeg = (sgrSpin * 180) / Math.PI
      const zoom = reducedMotion ? 1 : 1 + scrollRatio * 0.09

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
      const modeScale = isDark ? 1 : 0.44

      // 1. Calm deep outer cosmos PSF stars (no blocky squares, no harsh blinking!)
      for (let i = 0; i < bgStars.length; i++) {
        const s = bgStars[i]
        const sx = s.x - smoothPointer.x * 9
        const sy = ((s.y - smoothScroll * 0.03) % height + height) % height
        if (Math.hypot(sx - cx, sy - cy) < curBh * 1.15) continue

        const shimmer = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(tSec * s.twSpeed + s.phase)
        ctx.globalAlpha = s.alpha * shimmer * (isDark ? 0.92 : 0.34)
        const sprite = (isDark && s.isHero) ? darkHeroSprites[s.colorIdx] : baseSprites[s.colorIdx]
        const sz = s.spriteSize
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)
      }

      // 2. Live orbiting Milky Way PSF stars (spectral colors + soft Gaussian glow)
      for (let i = 0; i < orbitStars.length; i++) {
        const s = orbitStars[i]
        if (!reducedMotion) s.angle += s.speed

        const rNow = s.r * zoom
        const sx = cx + Math.cos(s.angle) * rNow
        const sy = cy + Math.sin(s.angle) * rNow

        if (sx < -28 || sx > width + 28 || sy < -28 || sy > height + 28) continue
        if (rNow < curBh * 1.25) continue

        const shimmer = reducedMotion ? 1 : 0.88 + 0.12 * Math.sin(tSec * s.twSpeed + s.phase)
        ctx.globalAlpha = Math.min(1, s.alpha * shimmer * modeScale)
        const sprite = (isDark && s.isHero) ? darkHeroSprites[s.colorIdx] : baseSprites[s.colorIdx]
        const sz = s.spriteSize
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)
      }
      ctx.globalAlpha = 1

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
              : `rgba(180, 83, 9, ${f * fadeIntoDark * 0.28})`
            ctx.lineWidth = Math.max(0.6, (0.9 + heat * 1.1) * f)
            ctx.lineCap = 'round'
            ctx.stroke()
          }
        }

        ctx.globalAlpha = fadeIntoDark * (isDark ? 0.95 : 0.6)
        const sprite = baseSprites[heat > 0.5 ? 4 : st.colorIdx]
        const sz = st.size * (1.2 + proximity * 0.8)
        ctx.drawImage(sprite, sx - sz * 0.5, sy - sz * 0.5, sz, sz)
      }
      ctx.globalAlpha = 1

      // 4. Photorealistic textured planets silently spiraling inward & vanishing into Sagittarius A*
      for (let i = 0; i < activePlanets.length; i++) {
        const pl = activePlanets[i]
        if (!reducedMotion) {
          const gravBoost = 1 + Math.pow((bhRadius * 1.55) / Math.max(pl.r, bhRadius * 0.85), 2.05)
          pl.angle -= 0.005 * gravBoost
          pl.r -= pl.radialSpeed * gravBoost * 0.36
          pl.axialSpin += pl.axialSpeed

          if (pl.r <= bhRadius * 0.95) {
            const specIdx = PLANET_SPECS.indexOf(pl.spec)
            Object.assign(pl, createPlanetInstance(specIdx >= 0 ? specIdx : i, false))
            continue
          }
        }

        const rNow = pl.r * zoom
        const sx = cx + Math.cos(pl.angle) * rNow
        const sy = cy + Math.sin(pl.angle) * rNow

        if (!reducedMotion) {
          pl.trail.push({ x: sx, y: sy })
          if (pl.trail.length > 24) pl.trail.shift()
        }

        const stretch = Math.max(0, Math.min(1, (bhRadius * 3.0 - pl.r) / (bhRadius * 2.1)))
        const fadeIntoDark = Math.max(0, Math.min(1, (pl.r - bhRadius * 0.95) / (bhRadius * 0.55)))
        drawRealisticPlanet(pl, sx, sy, cx, cy, stretch, (isDark ? 0.98 : 0.78) * fadeIntoDark)
      }

      // 5. Rare graceful shooting stars in outer cosmos
      if (!reducedMotion && time >= nextMeteorAt) {
        spawnMeteor()
        nextMeteorAt = time + 4400 + Math.random() * 5000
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
        grad.addColorStop(0.72, `rgba(${tailRgb}, ${fade * (isDark ? 0.36 : 0.16)})`)
        grad.addColorStop(1, `rgba(${isDark ? '255, 255, 255' : '14, 165, 233'}, ${fade * (isDark ? 0.88 : 0.42)})`)

        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(m.x, m.y)
        ctx.strokeStyle = grad
        ctx.lineWidth = isDark ? 1.65 : 1.2
        ctx.lineCap = 'round'
        ctx.stroke()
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
          className="absolute top-1/2 left-1/2 will-change-transform origin-center"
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
            className="w-full h-full object-contain opacity-[0.22] dark:opacity-[0.94] select-none transition-opacity duration-500"
            draggable={false}
          />
        </div>

        {/* Layer 2: Real EHT-Style Sagittarius A* Supermassive Black Hole plasma (ZERO blinking!) */}
        <div
          ref={sgrBoxRef}
          className="absolute top-1/2 left-1/2 will-change-transform origin-center dark:mix-blend-screen"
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
            className="w-full h-full object-contain opacity-[0.35] dark:opacity-[0.98] select-none transition-opacity duration-500"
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
              'radial-gradient(circle at 50% 50%, #000000 0%, #000000 84%, rgba(0,0,0,0.72) 94%, transparent 100%)',
          }}
        />

        {/* Light Mode soft veil so typography stays crisp */}
        <div
          className="absolute inset-0 pointer-events-none dark:hidden"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, rgba(246,248,252,0.28) 0%, rgba(246,248,252,0.76) 65%, rgba(246,248,252,0.96) 100%)',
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

        {/* Layer 3: Photorealistic Gaussian PSF Stars & Textured 3D-Lit Planets */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />
      </div>
    </>
  )
}

export default AmbientBackground
