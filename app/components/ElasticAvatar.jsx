'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import Image from 'next/image'
import { createPlushie } from './plushie'

/**
 * Yeasin Munshi Authentic Expression Textures
 * High-resolution cutouts corresponding to the interactive plushie engine:
 * - smile: resting confident smile
 * - ouch: teeth clenched, eyes grimacing in pain (pulled / held)
 * - dizzy: winking with tongue sticking out (released & wobbling)
 * - shock: mouth wide open in "O", eyes wide (tapped / startled)
 */
const YEASIN_FACES = {
    neutral: '/face/yeasin-real.png?v=6',
    smile: '/face/yeasin-smile.png?v=6',
    ouch: '/face/yeasin-ouch.png?v=6',
    dizzy: '/face/yeasin-dizzy.png?v=6',
    shock: '/face/yeasin-shock.png?v=6',
}

const REACTIONS = {
    hovered: ['smile'],
    held: ['ouch', 'shock'],
    pulled: ['ouch', 'shock'],
    tapped: ['shock'],
    dazed: ['dizzy', 'ouch'],
    fedUp: ['dizzy', 'ouch'],
}

/**
 * ElasticAvatar - 1:1 Authentic Javi Lopez (@rameerez) Interactive Elastic Plushie Avatar
 * Driven by the exact wave-equation physics engine from the video, featuring Yeasin Munshi.
 *
 * Capabilities matching the video:
 * - Continuous wave-equation skin physics (ü = c²∇²u − ω²·u − γ·u̇ + ν∇²u̇)
 * - Organic soft-neck head sway and tilt towards mouse/touch drag
 * - Real-time expression switching: pull = ouch grimace, release = dizzy tongue-out wobble, tap = shock
 * - Fake 3D lighting relief computed from mesh normal and skin slope
 * - Circular frame clipping (bust fits circular badge, head pops out at the top)
 * - Authentic circular glass reticle tracking the pointer (exact match to video frames 00:04 & 00:06)
 * - Signature vibrant orange circular backdrop badge (#F05523)
 * - Procedural Web Audio API boing synthesizer with pitch tied to stretch distance
 * - Full desktop & touch screen mobile support
 */
const ElasticAvatar = ({
    size = 400,
}) => {
    const canvasRef = useRef(null)
    const containerRef = useRef(null)
    const audioCtxRef = useRef(null)
    const reticleTimerRef = useRef(null)
    const [isReady, setIsReady] = useState(false)
    const [reticle, setReticle] = useState({ visible: false, x: 0, y: 0 })

    // Procedural Web Audio boing synthesizer (reuses a single AudioContext to prevent browser limit errors)
    const playBoingSound = useCallback((intensity = 1) => {
        try {
            const AudioCtx = window.AudioContext || window.webkitAudioContext
            if (!AudioCtx) return
            if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
                audioCtxRef.current = new AudioCtx()
            }
            const ctx = audioCtxRef.current
            if (ctx.state === 'suspended') {
                ctx.resume()
            }
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()

            osc.type = 'sine'
            const baseFreq = 180 + Math.min(intensity, 2.5) * 85
            osc.frequency.setValueAtTime(baseFreq, ctx.currentTime)
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 2.3, ctx.currentTime + 0.07)
            osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.75, ctx.currentTime + 0.24)

            gain.gain.setValueAtTime(0.12, ctx.currentTime)
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.26)

            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.28)
        } catch (_) {}
    }, [])

    useEffect(() => {
        const canvas = canvasRef.current
        const container = containerRef.current
        if (!canvas || !container) return

        let isCancelled = false
        let plushInstance = null
        let isGrabbing = false

        const handlePointerMove = (e) => {
            if (!isGrabbing) return
            const rect = container.getBoundingClientRect()
            const x = e.clientX - rect.left
            const y = e.clientY - rect.top
            setReticle({ visible: true, x, y })
        }

        const handlePointerUp = () => {
            if (isGrabbing) {
                isGrabbing = false
                setReticle({ visible: false, x: 0, y: 0 })
            }
        }

        window.addEventListener('pointermove', handlePointerMove, { passive: true })
        window.addEventListener('pointerup', handlePointerUp, { passive: true })
        window.addEventListener('pointercancel', handlePointerUp, { passive: true })

        // Initialize the exact Plushie physics engine from the video
        createPlushie(canvas, {
            faces: YEASIN_FACES,
            reactions: REACTIONS,
            frame: { kind: 'circle', x: 0.50, y: 0.55, r: 0.44 },
            pad: 0.22,
            wobble: 2.3,
            damping: 0.14,
            flesh: 0.35,
            grabRadius: 0.09,
            maxPull: 0.60,
            sway: 1.15,
            relief: 1.1,
            neck: { x: 0.5, y: 0.8 },
        })
            .then((plush) => {
                if (isCancelled) {
                    try { plush.destroy() } catch (_) {}
                    return
                }
                plushInstance = plush
                setIsReady(true)

                plush.on('grab', (data) => {
                    isGrabbing = true
                    if (reticleTimerRef.current) {
                        clearTimeout(reticleTimerRef.current)
                        reticleTimerRef.current = null
                    }
                    if (data && data.clientX !== undefined) {
                        const rect = container.getBoundingClientRect()
                        setReticle({ visible: true, x: data.clientX - rect.left, y: data.clientY - rect.top })
                    }
                })

                plush.on('release', ({ pulled, cancelled }) => {
                    isGrabbing = false
                    if (reticleTimerRef.current) {
                        clearTimeout(reticleTimerRef.current)
                        reticleTimerRef.current = null
                    }
                    setReticle({ visible: false, x: 0, y: 0 })
                    if (!cancelled && pulled > 0.04) {
                        playBoingSound(pulled * 3.5)
                    }
                })

                plush.on('tap', (data) => {
                    playBoingSound(0.85)
                    if (data && data.u !== undefined && data.v !== undefined) {
                        if (reticleTimerRef.current) clearTimeout(reticleTimerRef.current)
                        const pad = 0.22
                        const curSize = container.getBoundingClientRect().width || size
                        const x = ((data.u + pad) / (1 + 2 * pad)) * curSize
                        const y = ((data.v + pad) / (1 + 2 * pad)) * curSize
                        setReticle({ visible: true, x, y })
                        reticleTimerRef.current = setTimeout(() => {
                            setReticle({ visible: false, x: 0, y: 0 })
                            reticleTimerRef.current = null
                        }, 320)
                    }
                })
            })
            .catch((err) => {
                console.warn('Plushie initialization warning:', err)
            })

        return () => {
            isCancelled = true
            if (reticleTimerRef.current) {
                clearTimeout(reticleTimerRef.current)
                reticleTimerRef.current = null
            }
            window.removeEventListener('pointermove', handlePointerMove)
            window.removeEventListener('pointerup', handlePointerUp)
            window.removeEventListener('pointercancel', handlePointerUp)
            if (plushInstance) {
                try {
                    plushInstance.destroy()
                } catch (_) {}
            }
            if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
                audioCtxRef.current.close().catch(() => {})
                audioCtxRef.current = null
            }
        }
    }, [playBoingSound, size])

    // Image coordinate alignment with pad: 0.22 (fallback width for Next/Image attributes)
    const pad = 0.22
    const imgSize = Math.round(size / (1 + 2 * pad))

    return (
        <div
            ref={containerRef}
            className='relative flex items-center justify-center select-none overflow-visible w-[min(86vw,340px)] h-[min(86vw,340px)] sm:w-[360px] sm:h-[360px] lg:w-[400px] lg:h-[400px] max-w-full aspect-square'
        >
            {/* Iconic Vibrant Orange Circular Backdrop Badge (Exact match to video) */}
            <div
                className='absolute rounded-full pointer-events-none'
                style={{
                    width: '61%',
                    height: '61%',
                    left: '19.5%',
                    top: '23%',
                    backgroundColor: '#F05523',
                    boxShadow: '0 20px 50px rgba(240, 85, 35, 0.40), inset 0 2px 6px rgba(255, 255, 255, 0.3)',
                }}
            />

            {/* Static high-res placeholder image while WebGL textures prepare */}
            {!isReady && (
                <Image
                    src='/face/yeasin-real.png'
                    alt='Yeasin Munshi'
                    width={imgSize}
                    height={imgSize}
                    sizes='(max-width: 640px) 60vw, 280px'
                    priority
                    className='absolute pointer-events-none z-10 transition-opacity duration-300'
                    style={{
                        width: '69.44%',
                        height: '69.44%',
                        left: '15.28%',
                        top: '15.28%',
                        objectFit: 'contain',
                    }}
                />
            )}

            {/* Authentic Elastic Plushie Canvas */}
            <canvas
                ref={canvasRef}
                className='relative z-20 w-full h-full touch-none cursor-grab active:cursor-grabbing'
                style={{
                    filter: 'drop-shadow(0 15px 25px rgba(0,0,0,0.22))',
                }}
                aria-label='Interactive elastic avatar of Yeasin Munshi. Pull, stretch, or tap the face.'
                role='img'
            />

            {/* Authentic Circular Glass Reticle (Exact match to video frames 00:04 & 00:06) */}
            {reticle.visible && (
                <svg
                    className='absolute inset-0 w-full h-full pointer-events-none z-30 overflow-visible'
                >
                    {/* Outer translucent glass ring */}
                    <circle
                        cx={reticle.x}
                        cy={reticle.y}
                        r={13}
                        fill='rgba(255, 255, 255, 0.45)'
                        stroke='rgba(0, 0, 0, 0.6)'
                        strokeWidth='1.5'
                    />
                    {/* Center precision target dot */}
                    <circle
                        cx={reticle.x}
                        cy={reticle.y}
                        r={2.5}
                        fill='rgba(0, 0, 0, 0.85)'
                    />
                </svg>
            )}
        </div>
    )
}

export default ElasticAvatar