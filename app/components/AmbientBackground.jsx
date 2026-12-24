'use client'

import React, { useEffect, useRef } from 'react'

/**
 * Deterministic floating developer tokens so SSR & client hydration stay perfectly matched.
 * Depth-varied blur/size keeps far-margin atmosphere rich without hurting readability.
 */
const CODE_GLYPHS = [
  { text: '</>', left: '4%', top: '16%', size: 'text-sm', dur: '18s', delay: '-2s' },
  { text: '{ }', left: '93%', top: '20%', size: 'text-base', dur: '22s', delay: '-6s' },
  { text: '=>', left: '10%', top: '48%', size: 'text-sm', dur: '16s', delay: '-9s' },
  { text: 'async', left: '89%', top: '52%', size: 'text-xs', dur: '24s', delay: '-4s' },
  { text: 'await', left: '6%', top: '76%', size: 'text-xs', dur: '20s', delay: '-11s' },
  { text: 'api/', left: '91%', top: '80%', size: 'text-xs', dur: '19s', delay: '-7s' },
  { text: '&&', left: '23%', top: '11%', size: 'text-xs', dur: '25s', delay: '-14s' },
  { text: 'git', left: '77%', top: '13%', size: 'text-xs', dur: '21s', delay: '-10s' },
  { text: 'fn()', left: '18%', top: '88%', size: 'text-xs', dur: '23s', delay: '-5s' },
  { text: 'REST', left: '81%', top: '72%', size: 'text-[11px]', dur: '26s', delay: '-15s' },
  { text: 'JWT', left: '3%', top: '42%', size: 'text-[11px]', dur: '27s', delay: '-13s' },
  { text: '[...]', left: '94%', top: '39%', size: 'text-xs', dur: '21s', delay: '-3s' },
]

/**
 * Sleek vertical fiber-optic data traces running softly down outer margins.
 */
const FIBER_STREAMS = [
  { left: '7%', dur: '11s', delay: '-1s' },
  { left: '19%', dur: '15s', delay: '-6s' },
  { left: '82%', dur: '13s', delay: '-4s' },
  { left: '93%', dur: '10s', delay: '-8s' },
]

/**
 * AmbientBackground
 * High-craft interactive developer background engine (60/120fps, zero React re-renders):
 * 1. Smoothly lerped cursor spotlight illuminating the architectural dot grid
 * 2. Morphing atmospheric light blooms + slowly rotating technical orbit rings
 * 3. Scroll-linked parallax geometric network canvas with:
 *    - Depth-layered nodes & subtle polygon mesh shimmer
 *    - Interactive cursor gravity links
 *    - Click-triggered radial sonar shockwaves across the network
 *    - Glowing dual-speed data-pulse trails along active edges
 * 4. Vertical fiber-optic data traces + horizontal scanning pulse + floating monospace glyphs
 * 5. Sleek top-edge scroll progress hairline
 */
const AmbientBackground = () => {
  const canvasRef = useRef(null)
  const spotlightRef = useRef(null)
  const gridRef = useRef(null)
  const orbitRef = useRef(null)
  const progressRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const isCoarse = window.matchMedia('(pointer: coarse)').matches

    let width = window.innerWidth
    let height = window.innerHeight
    let dpr = Math.min(window.devicePixelRatio || 1, 2)
    let isDark = document.documentElement.classList.contains('dark')
    let rafId = null
    let isPaused = document.hidden

    const pointer = { x: width * 0.5, y: height * 0.35, active: false }
    const smoothPointer = { x: width * 0.5, y: height * 0.35 }
    let scrollY = window.scrollY
    let smoothScroll = scrollY

    let nodes = []
    let pulses = []
    let ripples = []

    const createNodes = () => {
      const count = width < 640 ? 22 : width < 1024 ? 36 : 54
      nodes = Array.from({ length: count }, () => {
        const depth = 0.45 + Math.random() * 0.75 // pseudo-3D layer
        const speed = (0.14 + Math.random() * 0.24) * depth
        const angle = Math.random() * Math.PI * 2
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          r: (1.0 + Math.random() * 1.45) * depth,
          depth,
          phase: Math.random() * Math.PI * 2,
          energy: 0, // flares up when hit by click ripple or cursor
        }
      })
      pulses = []
      ripples = []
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
      createNodes()
      updateProgress()
      if (reducedMotion) drawFrame(0)
    }

    const drawFrame = (time) => {
      ctx.clearRect(0, 0, width, height)

      // Smoothly interpolate pointer & scroll for buttery GPU parallax
      smoothPointer.x += (pointer.x - smoothPointer.x) * 0.08
      smoothPointer.y += (pointer.y - smoothPointer.y) * 0.08
      smoothScroll += (scrollY - smoothScroll) * 0.08

      // Update cursor spotlight glow directly on DOM
      if (spotlightRef.current && !isCoarse) {
        spotlightRef.current.style.transform = `translate3d(${smoothPointer.x - 320}px, ${smoothPointer.y - 320}px, 0)`
        spotlightRef.current.style.opacity = pointer.active ? '1' : '0.45'
      }

      // Subtle architectural grid vertical parallax
      if (gridRef.current && !reducedMotion) {
        const py = -(smoothScroll * 0.08) % 28
        gridRef.current.style.transform = `translate3d(0, ${py}px, 0)`
      }

      // Subtle scroll-linked rotation bias on hero technical HUD rings
      if (orbitRef.current && !reducedMotion) {
        const rot = smoothScroll * 0.025
        orbitRef.current.style.transform = `translate3d(-50%, ${-smoothScroll * 0.14}px, 0) rotate(${rot}deg)`
      }

      const maxDist = width < 640 ? 115 : 155
      const mouseDist = 195
      const tSec = time * 0.001

      // Update ripples (expanding sonar shockwaves on click)
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.radius += 4.8
        r.alpha *= 0.968
        if (r.alpha < 0.015 || r.radius > r.maxRadius) {
          ripples.splice(i, 1)
          continue
        }
        ctx.beginPath()
        ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2)
        ctx.strokeStyle = isDark
          ? `rgba(56, 189, 248, ${r.alpha * 0.42})`
          : `rgba(2, 132, 199, ${r.alpha * 0.28})`
        ctx.lineWidth = 1.25
        ctx.stroke()
      }

      // Update nodes
      if (!reducedMotion) {
        for (let i = 0; i < nodes.length; i++) {
          const n = nodes[i]
          n.x += n.vx
          n.y += n.vy
          n.energy *= 0.94

          // Wrap softly around viewport
          if (n.x < -30) n.x = width + 30
          else if (n.x > width + 30) n.x = -30
          if (n.y < -30) n.y = height + 30
          else if (n.y > height + 30) n.y = -30

          // Ripple wave deflection & illumination
          for (let k = 0; k < ripples.length; k++) {
            const r = ripples[k]
            const dx = n.x - r.x
            const dy = n.y - r.y
            const dist = Math.hypot(dx, dy)
            if (Math.abs(dist - r.radius) < 28 && dist > 1) {
              const push = r.alpha * 0.85 * n.depth
              n.x += (dx / dist) * push
              n.y += (dy / dist) * push
              n.energy = Math.min(1, n.energy + r.alpha * 0.5)
            }
          }

          // Soft cursor repulsion
          if (!isCoarse && pointer.active) {
            const dx = n.x - smoothPointer.x
            const dy = n.y - smoothPointer.y
            const dist = Math.hypot(dx, dy)
            if (dist > 0 && dist < 120) {
              const push = ((120 - dist) / 120) * 0.35 * n.depth
              n.x += (dx / dist) * push
              n.y += (dy / dist) * push
              n.energy = Math.min(1, n.energy + 0.04)
            }
          }
        }
      }

      // Build neighbor list for both crisp edges & subtle triangle mesh shimmer
      const neighbors = Array.from({ length: nodes.length }, () => [])

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const dist = Math.hypot(dx, dy)
          if (dist < maxDist) {
            neighbors[i].push(j)
            const strength = 1 - dist / maxDist
            const boost = Math.max(a.energy, b.energy)
            const baseAlpha = isDark ? 0.14 : 0.08
            const alpha = Math.min(0.55, strength * (baseAlpha + boost * 0.24))

            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(b.x, b.y)
            ctx.strokeStyle = boost > 0.12
              ? (isDark ? `rgba(56, 189, 248, ${alpha})` : `rgba(2, 132, 199, ${alpha})`)
              : (isDark ? `rgba(148, 163, 184, ${alpha})` : `rgba(15, 23, 42, ${alpha})`)
            ctx.lineWidth = 0.75 + boost * 0.55
            ctx.stroke()

            // Occasionally launch a glowing data packet with trail along an edge
            if (!reducedMotion && pulses.length < 11 && Math.random() < 0.00075) {
              pulses.push({
                from: a,
                to: b,
                t: 0,
                speed: 0.009 + Math.random() * 0.011,
                accent: Math.random() > 0.35, // cyan vs subtle indigo
              })
            }
          }
        }

        // Interactive cursor link beams (desktop)
        if (!isCoarse && pointer.active) {
          const dx = a.x - smoothPointer.x
          const dy = a.y - smoothPointer.y
          const dist = Math.hypot(dx, dy)
          if (dist < mouseDist) {
            const strength = 1 - dist / mouseDist
            ctx.beginPath()
            ctx.moveTo(a.x, a.y)
            ctx.lineTo(smoothPointer.x, smoothPointer.y)
            ctx.strokeStyle = isDark
              ? `rgba(56, 189, 248, ${strength * 0.34})`
              : `rgba(2, 132, 199, ${strength * 0.22})`
            ctx.lineWidth = 0.9
            ctx.stroke()
          }
        }
      }

      // Subtle futuristic triangle mesh fills where 3 nodes cluster closely
      if (width >= 640) {
        const triMax = maxDist * 0.86
        for (let i = 0; i < nodes.length; i++) {
          const list = neighbors[i]
          if (list.length < 2) continue
          const a = nodes[i]
          for (let p = 0; p < list.length; p++) {
            const j = list[p]
            const b = nodes[j]
            if (Math.hypot(a.x - b.x, a.y - b.y) > triMax) continue
            for (let q = p + 1; q < list.length; q++) {
              const k = list[q]
              const c = nodes[k]
              if (Math.hypot(b.x - c.x, b.y - c.y) < triMax && Math.hypot(a.x - c.x, a.y - c.y) < triMax) {
                const energy = (a.energy + b.energy + c.energy) / 3
                const fillAlpha = isDark ? 0.022 + energy * 0.055 : 0.016 + energy * 0.035
                ctx.beginPath()
                ctx.moveTo(a.x, a.y)
                ctx.lineTo(b.x, b.y)
                ctx.lineTo(c.x, c.y)
                ctx.closePath()
                ctx.fillStyle = isDark
                  ? `rgba(56, 189, 248, ${fillAlpha})`
                  : `rgba(14, 165, 233, ${fillAlpha})`
                ctx.fill()
              }
            }
          }
        }
      }

      // Draw traveling data packets with tapered glowing tails
      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += p.speed
        if (p.t >= 1) {
          p.to.energy = Math.min(1, p.to.energy + 0.55)
          pulses.splice(i, 1)
          continue
        }
        const tailT = Math.max(0, p.t - 0.22)
        const hx = p.from.x + (p.to.x - p.from.x) * p.t
        const hy = p.from.y + (p.to.y - p.from.y) * p.t
        const tx = p.from.x + (p.to.x - p.from.x) * tailT
        const ty = p.from.y + (p.to.y - p.from.y) * tailT
        const alpha = Math.sin(p.t * Math.PI)

        const rgb = p.accent
          ? (isDark ? '56, 189, 248' : '2, 132, 199')
          : (isDark ? '129, 140, 248' : '79, 70, 229')

        const grad = ctx.createLinearGradient(tx, ty, hx, hy)
        grad.addColorStop(0, `rgba(${rgb}, 0)`)
        grad.addColorStop(1, `rgba(${rgb}, ${alpha * (isDark ? 0.8 : 0.55)})`)

        ctx.beginPath()
        ctx.moveTo(tx, ty)
        ctx.lineTo(hx, hy)
        ctx.strokeStyle = grad
        ctx.lineWidth = 1.65
        ctx.lineCap = 'round'
        ctx.stroke()

        ctx.beginPath()
        ctx.arc(hx, hy, 2.0, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${rgb}, ${alpha * (isDark ? 0.92 : 0.72)})`
        ctx.fill()
      }

      // Draw constellation nodes with breathing halo
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i]
        const breathe = reducedMotion ? 1 : 0.82 + 0.18 * Math.sin(tSec * 1.5 + n.phase)

        if (n.energy > 0.18) {
          ctx.beginPath()
          ctx.arc(n.x, n.y, n.r + 4.5 * n.energy, 0, Math.PI * 2)
          ctx.fillStyle = isDark
            ? `rgba(56, 189, 248, ${n.energy * 0.22})`
            : `rgba(2, 132, 199, ${n.energy * 0.14})`
          ctx.fill()
        }

        ctx.beginPath()
        ctx.arc(n.x, n.y, n.r + n.energy * 0.8, 0, Math.PI * 2)
        ctx.fillStyle = n.energy > 0.2
          ? (isDark ? `rgba(125, 211, 252, ${0.45 + n.energy * 0.45})` : `rgba(2, 132, 199, ${0.35 + n.energy * 0.45})`)
          : (isDark ? `rgba(148, 163, 184, ${0.32 * breathe * n.depth})` : `rgba(15, 23, 42, ${0.22 * breathe * n.depth})`)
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
      // Spawn subtle sonar shockwave on clicks outside buttons/inputs
      const target = e.target
      if (target && target.closest && target.closest('a, button, input, textarea, canvas, [role="button"]')) {
        return
      }
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: Math.min(340, width * 0.35),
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
      {/* Sleek Top Scroll Progress Beam */}
      <div
        aria-hidden="true"
        className="fixed top-0 left-0 right-0 h-[2px] pointer-events-none z-[60]"
      >
        <div
          ref={progressRef}
          className="h-full w-full origin-left bg-gradient-to-r from-blue-600 via-cyan-400 to-indigo-500 opacity-85"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      <div aria-hidden="true" className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        {/* Morphing atmospheric light depth */}
        <div className="animate-ambient-a absolute -top-48 left-1/2 w-[960px] h-[520px] bg-gradient-to-b from-sky-400/[0.11] via-indigo-400/[0.045] to-transparent rounded-full blur-[120px] dark:from-sky-400/[0.13] dark:via-indigo-500/[0.065]" />
        <div className="animate-ambient-b absolute top-[34%] -right-40 w-[560px] h-[560px] bg-gradient-to-bl from-indigo-400/[0.06] to-transparent rounded-full blur-[140px] dark:from-indigo-500/[0.075]" />
        <div className="animate-ambient-c absolute bottom-[-12%] -left-32 w-[580px] h-[580px] bg-gradient-to-tr from-slate-400/[0.06] via-cyan-400/[0.04] to-transparent rounded-full blur-[140px] dark:from-cyan-500/[0.06]" />

        {/* Interactive cursor spotlight aura */}
        <div
          ref={spotlightRef}
          className="hidden sm:block absolute top-0 left-0 w-[640px] h-[640px] rounded-full transition-opacity duration-500 will-change-transform bg-[radial-gradient(circle,rgba(14,165,233,0.085)_0%,rgba(99,102,241,0.035)_38%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(56,189,248,0.11)_0%,rgba(99,102,241,0.045)_40%,transparent_70%)]"
          style={{ opacity: 0.45, transform: 'translate3d(20vw, 10vh, 0)' }}
        />

        {/* Scroll-parallax architectural dot grid */}
        <div
          ref={gridRef}
          className="absolute -inset-y-12 inset-x-0 bg-[radial-gradient(rgba(15,23,42,0.07)_1px,transparent_1px)] dark:bg-[radial-gradient(rgba(148,163,184,0.095)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_80%_75%_at_50%_28%,#000_58%,transparent_100%)] will-change-transform"
        />

        {/* Slowly rotating precision orbital arcs behind top/hero */}
        <div
          ref={orbitRef}
          className="hidden md:flex items-center justify-center absolute -top-28 left-1/2 w-[920px] h-[920px] will-change-transform"
          style={{ transform: 'translate3d(-50%, 0, 0)' }}
        >
          <div className="animate-orbit-slow absolute inset-0 rounded-full border border-dashed border-slate-900/[0.06] dark:border-sky-300/[0.07]" />
          <div className="animate-orbit-reverse absolute inset-24 rounded-full border border-slate-900/[0.045] dark:border-indigo-300/[0.06]" />
          <div className="animate-orbit-slow absolute inset-52 rounded-full border border-dashed border-sky-600/[0.08] dark:border-cyan-400/[0.08]" />
        </div>

        {/* Sleek vertical fiber-optic margin traces */}
        <div className="hidden sm:block absolute inset-0">
          {FIBER_STREAMS.map((stream, idx) => (
            <div
              key={idx}
              className="absolute top-0 bottom-0 w-px bg-slate-900/[0.025] dark:bg-white/[0.03]"
              style={{ left: stream.left }}
            >
              <div
                className="animate-fiber-stream w-px h-36 bg-gradient-to-b from-transparent via-sky-500/45 to-transparent dark:via-cyan-400/50"
                style={{
                  '--stream-dur': stream.dur,
                  '--stream-delay': stream.delay,
                }}
              />
            </div>
          ))}
        </div>

        {/* Subtle horizontal scanning pulse line */}
        <div className="animate-grid-scan absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-sky-500/25 to-transparent dark:via-cyan-400/25" />

        {/* Interactive geometric network + triangle mesh + data pulses + click ripples */}
        <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-95 dark:opacity-100" />

        {/* Subtle floating monospace developer glyphs */}
        <div className="absolute inset-0 hidden sm:block">
          {CODE_GLYPHS.map((glyph, idx) => (
            <span
              key={idx}
              className={`code-glyph animate-glyph-float absolute select-none font-semibold tracking-wider text-slate-900/[0.065] dark:text-sky-200/[0.085] ${glyph.size}`}
              style={{
                left: glyph.left,
                top: glyph.top,
                '--glyph-dur': glyph.dur,
                '--glyph-delay': glyph.delay,
              }}
            >
              {glyph.text}
            </span>
          ))}
        </div>
      </div>
    </>
  )
}

export default AmbientBackground
