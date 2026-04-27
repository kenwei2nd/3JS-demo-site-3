import { useEffect, useRef, useState, useCallback } from 'react'
import { gsap } from 'gsap'

// ── Smoke canvas ──────────────────────────────────────────────────────────────
function Smoke({ side }) {
  const canvasRef = useRef(null)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    canvas.width = 320
    canvas.height = 460
    const cx = side === 'right' ? 170 : 150
    const puffs = Array.from({ length: 18 }, (_, i) => ({
      x: cx + (Math.random() - 0.5) * 50,
      y: 340 - i * 5,
      r: 10 + Math.random() * 16,
      o: 0,
      drift: (Math.random() - 0.5) * 0.5,
      rise: 0.4 + Math.random() * 0.3,
      phase: Math.random() * Math.PI * 2,
    }))
    let raf, t = 0
    function draw() {
      raf = requestAnimationFrame(draw)
      ctx.clearRect(0, 0, 320, 460)
      t += 0.016
      puffs.forEach(p => {
        p.y -= p.rise * 0.45
        p.x += p.drift * 0.3 + Math.sin(t * 0.7 + p.phase) * 0.3
        p.r += 0.09
        const dist = 340 - p.y
        p.o = Math.max(0, 0.17 * (1 - dist / 280))
        if (p.y < 30 || p.o <= 0) {
          p.y = 340 + Math.random() * 15
          p.x = cx + (Math.random() - 0.5) * 45
          p.r = 9 + Math.random() * 12
          p.drift = (Math.random() - 0.5) * 0.55
        }
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r)
        g.addColorStop(0, `rgba(210,190,145,${p.o})`)
        g.addColorStop(0.5, `rgba(170,150,110,${p.o * 0.45})`)
        g.addColorStop(1, 'rgba(120,100,70,0)')
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = g
        ctx.fill()
      })
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [side])

  return (
    <canvas ref={canvasRef} style={{
      position: 'absolute',
      bottom: '2%',
      [side === 'right' ? 'right' : 'left']: '8%',
      width: '160px', height: '220px',
      pointerEvents: 'none', zIndex: 4, opacity: 0.75,
    }} />
  )
}

// ── Scene data ────────────────────────────────────────────────────────────────
const SCENES = [
  {
    image: '/burger.png',
    eyebrow: 'Welcome to Noir',
    headline: ['Food', 'is theatre.'],
    desc: "Every plate is a performance. Every bite, a revelation. Welcome to London's most intimate dining experience.",
    detail: '14 Mayfair Lane · Est. 2019',
    cta: null,
    imgSide: 'right',
  },
  {
    image: '/fries.png',
    eyebrow: 'The Craft',
    headline: ['Every bite,', 'intentional.'],
    desc: 'Nothing arrives by accident. Our chefs obsess over texture, temperature and timing — from first cut to final flame.',
    detail: 'Sourced within 40 miles · Changed weekly',
    cta: null,
    imgSide: 'left',
  },
  {
    image: '/pie.png',
    eyebrow: 'The Menu',
    headline: ['Seasonal.', 'Soulful.', 'Alive.'],
    desc: "Our menu is written fresh each week — driven by what's at its absolute peak. Never the same sitting twice.",
    detail: '7-course tasting menu · £145 per person',
    cta: null,
    imgSide: 'right',
  },
  {
    image: '/cocktail.png',
    eyebrow: 'Reserve Your Evening',
    headline: ['Twelve seats.', 'One sitting.', 'No compromise.'],
    desc: 'A single nightly service for twelve guests. Chef-led. Story-driven. An evening unlike anything else in London.',
    detail: 'Tuesday – Saturday · 7:30pm',
    cta: 'Request a Table',
    imgSide: 'left',
  },
]

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [current, setCurrent] = useState(0)
  const imgRefs = useRef([])
  const textRefs = useRef([])
  const glowRefs = useRef([])
  const isAnimating = useRef(false)
  const currentRef = useRef(0)
  // Detect mobile
  const [isMobile, setIsMobile] = useState(false)
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  // Init: show scene 0, hide rest
  useEffect(() => {
    SCENES.forEach((_, i) => {
      const img = imgRefs.current[i]
      const txt = textRefs.current[i]
      if (!img || !txt) return
      gsap.set(img, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 60, scale: i === 0 ? 1 : 0.94 })
      gsap.set(txt, { opacity: i === 0 ? 1 : 0, y: i === 0 ? 0 : 40 })
    })
    gsap.fromTo(imgRefs.current[0],
      { opacity: 0, y: 50, scale: 0.93 },
      { opacity: 1, y: 0, scale: 1, duration: 1.4, ease: 'power3.out', delay: 0.2 }
    )
    gsap.fromTo(textRefs.current[0],
      { opacity: 0, y: 35 },
      { opacity: 1, y: 0, duration: 1.1, ease: 'power3.out', delay: 0.5 }
    )
  }, [])

  const goTo = useCallback((next) => {
    const prev = currentRef.current
    if (isAnimating.current || next === prev || next < 0 || next >= SCENES.length) return
    isAnimating.current = true
    const prevImg = imgRefs.current[prev]
    const prevTxt = textRefs.current[prev]
    const nextImg = imgRefs.current[next]
    const nextTxt = textRefs.current[next]
    const dir = next > prev ? 1 : -1
    const dur = 0.9

    gsap.set(nextImg, { opacity: 0, y: dir * 80, scale: 0.93 })
    gsap.set(nextTxt, { opacity: 0, y: dir * 50 })

    gsap.to(prevImg, { opacity: 0, y: dir * -60, scale: 0.95, duration: dur, ease: 'power2.inOut' })
    gsap.to(prevTxt, { opacity: 0, y: dir * -35, duration: dur * 0.8, ease: 'power2.in' })

    gsap.to(nextImg, {
      opacity: 1, y: 0, scale: 1,
      duration: dur, ease: 'power2.out', delay: dur * 0.3,
      onComplete: () => {
        isAnimating.current = false
        currentRef.current = next
        setCurrent(next)
      }
    })
    gsap.to(nextTxt, { opacity: 1, y: 0, duration: dur * 0.85, ease: 'power2.out', delay: dur * 0.45 })

    if (glowRefs.current[prev]) gsap.to(glowRefs.current[prev], { opacity: 0, duration: dur })
    if (glowRefs.current[next]) gsap.to(glowRefs.current[next], { opacity: 1, duration: dur, delay: dur * 0.3 })

    currentRef.current = next
    setCurrent(next)
  }, [])

  // Wheel / touch / key
  useEffect(() => {
    let lastWheel = 0
    const onWheel = (e) => {
      e.preventDefault()
      const now = Date.now()
      if (now - lastWheel < 800) return
      lastWheel = now
      goTo(currentRef.current + (e.deltaY > 0 ? 1 : -1))
    }
    let touchStartY = 0
    const onTouchStart = (e) => { touchStartY = e.touches[0].clientY }
    const onTouchEnd = (e) => {
      const dy = touchStartY - e.changedTouches[0].clientY
      if (Math.abs(dy) > 40) goTo(currentRef.current + (dy > 0 ? 1 : -1))
    }
    const onKey = (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') goTo(currentRef.current + 1)
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') goTo(currentRef.current - 1)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', onTouchStart, { passive: true })
    window.addEventListener('touchend', onTouchEnd, { passive: true })
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', onTouchStart)
      window.removeEventListener('touchend', onTouchEnd)
      window.removeEventListener('keydown', onKey)
    }
  }, [goTo])

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#080808', overflow: 'hidden' }}>

      {/* Nav */}
      <nav style={{
        position: 'absolute', top: 0, left: 0, right: 0, zIndex: 100,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: isMobile ? '1.4rem 5vw' : '2.2rem 4vw',
        background: 'linear-gradient(to bottom, rgba(8,8,8,0.9) 0%, transparent 100%)',
      }}>
        <span style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: isMobile ? '1.1rem' : '1.3rem', fontWeight: 300, letterSpacing: '0.25em', color: '#f0ead8' }}>NOIR</span>
        <div style={{ display: 'flex', gap: isMobile ? '1.4rem' : '2.5rem' }}>
          {['Menu', 'Story', 'Reserve'].map(l => (
            <a key={l} href="#" style={{ fontFamily: 'Inter,sans-serif', fontSize: isMobile ? '0.6rem' : '0.67rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(240,234,216,0.45)', textDecoration: 'none' }}
              onMouseEnter={e => e.target.style.color = '#c9a84c'}
              onMouseLeave={e => e.target.style.color = 'rgba(240,234,216,0.45)'}
            >{l}</a>
          ))}
        </div>
      </nav>

      {/* Progress dots — bottom centre on mobile, right side on desktop */}
      {isMobile ? (
        <div style={{ position: 'absolute', bottom: '1.8rem', left: '50%', transform: 'translateX(-50%)', zIndex: 100, display: 'flex', flexDirection: 'row', gap: '0.7rem', alignItems: 'center' }}>
          {SCENES.map((_, i) => (
            <button key={i} onClick={() => goTo(i)} style={{
              width: i === current ? '24px' : '4px',
              height: '4px',
              borderRadius: '4px',
              background: i === current ? '#c9a84c' : 'rgba(240,234,216,0.2)',
              border: 'none', padding: 0, cursor: 'pointer',
              transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)',
            }} />
          ))}
        </div>
      ) : (
        <div style={{ position: 'absolute', right: '2.2rem', top: '50%', transform: 'translateY(-50%)', zIndex: 100, display: 'flex', flexDirection: 'column', gap: '0.85rem', alignItems: 'center' }}>
          {SCENES.map((_, i) => (
            <button key={i} onClick={() => goTo(i)} style={{
              width: i === current ? '4px' : '3px',
              height: i === current ? '28px' : '3px',
              borderRadius: '4px',
              background: i === current ? '#c9a84c' : 'rgba(240,234,216,0.18)',
              border: 'none', padding: 0, cursor: 'pointer',
              transition: 'all 0.5s cubic-bezier(0.4,0,0.2,1)',
            }} />
          ))}
        </div>
      )}

      {/* Scroll hint */}
      <div style={{
        position: 'absolute', bottom: isMobile ? '3.5rem' : '2.5rem', left: '50%', transform: 'translateX(-50%)',
        zIndex: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem',
        opacity: current === 0 ? 1 : 0, transition: 'opacity 0.6s', pointerEvents: 'none',
      }}>
        <span style={{ fontFamily: 'Inter,sans-serif', fontSize: '0.58rem', letterSpacing: '0.28em', textTransform: 'uppercase', color: 'rgba(240,234,216,0.28)' }}>
          {isMobile ? 'Swipe' : 'Scroll'}
        </span>
        {!isMobile && <div style={{ width: '1px', height: '44px', background: 'linear-gradient(to bottom, rgba(201,168,76,0.5), transparent)', animation: 'linePulse 2s ease-in-out infinite' }} />}
      </div>

      {/* All scenes */}
      <div style={{ position: 'absolute', inset: 0 }}>
        {SCENES.map((scene, i) => {
          const isRight = scene.imgSide === 'right'
          return (
            <div key={i} style={{
              position: 'absolute', inset: 0,
              display: 'flex',
              flexDirection: isMobile ? 'column' : 'row',
              alignItems: isMobile ? 'stretch' : 'center',
              pointerEvents: i === current ? 'auto' : 'none',
            }}>

              {/* Ambient glow */}
              <div ref={el => glowRefs.current[i] = el} style={{
                position: 'absolute', inset: 0,
                background: isMobile
                  ? 'radial-gradient(ellipse 80% 40% at 50% 35%, rgba(201,168,76,0.09) 0%, transparent 70%)'
                  : `radial-gradient(ellipse 55% 65% at ${isRight ? '72%' : '28%'} 50%, rgba(201,168,76,0.08) 0%, transparent 65%)`,
                opacity: i === 0 ? 1 : 0,
                pointerEvents: 'none', zIndex: 1,
              }} />

              {isMobile ? (
                /* ── MOBILE LAYOUT: image top half, text bottom half ── */
                <>
                  {/* Image — top 52% */}
                  <div ref={el => imgRefs.current[i] = el} style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0,
                    height: '54%',
                    zIndex: 2,
                    display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
                  }}>
                    <img src={scene.image} alt="" style={{
                      width: '88%', height: '100%',
                      objectFit: 'contain',
                      maskImage: 'radial-gradient(ellipse 90% 80% at 50% 40%, black 20%, rgba(0,0,0,0.6) 55%, transparent 80%)',
                      WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 50% 40%, black 20%, rgba(0,0,0,0.6) 55%, transparent 80%)',
                      mixBlendMode: 'lighten',
                      filter: 'contrast(1.04) brightness(0.97)',
                    }} />
                    {/* Smoke centred for mobile */}
                    <canvas ref={el => {
                      // inline smoke for mobile — skip the Smoke component canvas positioning
                    }} style={{ display: 'none' }} />
                  </div>

                  {/* Text — bottom 48% */}
                  <div ref={el => textRefs.current[i] = el} style={{
                    position: 'absolute',
                    bottom: 0, left: 0, right: 0,
                    height: '50%',
                    zIndex: 10,
                    padding: '0 7vw 4.5rem',
                    display: 'flex', flexDirection: 'column', justifyContent: 'flex-start',
                    background: 'linear-gradient(to top, rgba(8,8,8,1) 60%, transparent 100%)',
                  }}>
                    <p style={{ fontFamily: 'Inter,sans-serif', fontSize: '0.58rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '0.9rem' }}>
                      {scene.eyebrow}
                    </p>
                    <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontWeight: 300, fontSize: 'clamp(2.4rem,11vw,4rem)', lineHeight: 0.92, letterSpacing: '-0.02em', color: '#f0ead8', marginBottom: '1.2rem' }}>
                      {scene.headline.map((line, li) => (
                        <span key={li} style={{ display: 'block', fontStyle: li % 2 === 1 ? 'italic' : 'normal' }}>{line}</span>
                      ))}
                    </h2>
                    <div style={{ width: '28px', height: '1px', background: '#c9a84c', opacity: 0.5, marginBottom: '1rem' }} />
                    <p style={{ fontFamily: 'Inter,sans-serif', fontSize: '0.78rem', lineHeight: 1.85, color: 'rgba(240,234,216,0.38)', marginBottom: '0.8rem' }}>
                      {scene.desc}
                    </p>
                    <p style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: '0.82rem', fontStyle: 'italic', color: 'rgba(201,168,76,0.5)', letterSpacing: '0.04em', marginBottom: scene.cta ? '1.4rem' : 0 }}>
                      {scene.detail}
                    </p>
                    {scene.cta && (
                      <a href="#" style={{ display: 'inline-flex', alignSelf: 'flex-start', alignItems: 'center', gap: '0.6rem', fontFamily: 'Inter,sans-serif', fontSize: '0.65rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#080808', background: '#c9a84c', padding: '0.85rem 2rem', textDecoration: 'none' }}>
                        {scene.cta} →
                      </a>
                    )}
                  </div>
                </>
              ) : (
                /* ── DESKTOP LAYOUT: side-by-side ── */
                <>
                  {/* Image */}
                  <div style={{
                    position: 'absolute',
                    [isRight ? 'right' : 'left']: '-2vw',
                    top: '50%', transform: 'translateY(-50%)',
                    width: '56vw', maxWidth: '860px',
                    zIndex: 2,
                  }}>
                    <div ref={el => imgRefs.current[i] = el} style={{ width: '100%', height: '100%' }}>
                      <img src={scene.image} alt="" style={{
                        width: '100%', height: 'auto', display: 'block',
                        objectFit: 'contain',
                        maskImage: isRight
                          ? 'radial-gradient(ellipse 80% 85% at 66% 50%, black 30%, rgba(0,0,0,0.55) 55%, transparent 80%)'
                          : 'radial-gradient(ellipse 80% 85% at 34% 50%, black 30%, rgba(0,0,0,0.55) 55%, transparent 80%)',
                        WebkitMaskImage: isRight
                          ? 'radial-gradient(ellipse 80% 85% at 66% 50%, black 30%, rgba(0,0,0,0.55) 55%, transparent 80%)'
                          : 'radial-gradient(ellipse 80% 85% at 34% 50%, black 30%, rgba(0,0,0,0.55) 55%, transparent 80%)',
                        mixBlendMode: 'lighten',
                        filter: 'contrast(1.04) brightness(0.97)',
                      }} />
                      <Smoke side={isRight ? 'right' : 'left'} />
                    </div>
                  </div>

                  {/* Text */}
                  <div ref={el => textRefs.current[i] = el} style={{
                    position: 'relative', zIndex: 10,
                    paddingLeft: isRight ? '4vw' : '56vw',
                    paddingRight: isRight ? '56vw' : '4vw',
                    maxWidth: '100%',
                  }}>
                    <p style={{ fontFamily: 'Inter,sans-serif', fontSize: '0.64rem', letterSpacing: '0.32em', textTransform: 'uppercase', color: '#c9a84c', marginBottom: '1.8rem' }}>
                      {scene.eyebrow}
                    </p>
                    <h2 style={{ fontFamily: '"Cormorant Garamond",serif', fontWeight: 300, fontSize: 'clamp(3rem,6.5vw,8rem)', lineHeight: 0.92, letterSpacing: '-0.02em', color: '#f0ead8', marginBottom: '2.2rem' }}>
                      {scene.headline.map((line, li) => (
                        <span key={li} style={{ display: 'block', fontStyle: li % 2 === 1 ? 'italic' : 'normal' }}>{line}</span>
                      ))}
                    </h2>
                    <div style={{ width: '36px', height: '1px', background: '#c9a84c', opacity: 0.5, marginBottom: '1.8rem' }} />
                    <p style={{ fontFamily: 'Inter,sans-serif', fontSize: '0.84rem', lineHeight: 1.95, color: 'rgba(240,234,216,0.4)', maxWidth: '330px', marginBottom: '1.4rem' }}>
                      {scene.desc}
                    </p>
                    <p style={{ fontFamily: '"Cormorant Garamond",serif', fontSize: '0.88rem', fontStyle: 'italic', color: 'rgba(201,168,76,0.5)', letterSpacing: '0.04em', marginBottom: scene.cta ? '2.4rem' : 0 }}>
                      {scene.detail}
                    </p>
                    {scene.cta && (
                      <a href="#" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.75rem', fontFamily: 'Inter,sans-serif', fontSize: '0.7rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#080808', background: '#c9a84c', padding: '1rem 2.5rem', textDecoration: 'none' }}>
                        {scene.cta} →
                      </a>
                    )}
                  </div>

                  {/* Scene counter */}
                  <div style={{ position: 'absolute', bottom: '2.5rem', [isRight ? 'left' : 'right']: '4vw', fontFamily: '"Cormorant Garamond",serif', fontSize: '0.7rem', fontStyle: 'italic', color: 'rgba(240,234,216,0.13)', letterSpacing: '0.1em', zIndex: 10 }}>
                    0{i + 1} — 0{SCENES.length}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300;1,400&family=Inter:wght@300;400;500&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #080808; overflow: hidden; cursor: crosshair; }
        @media (max-width: 767px) { body { cursor: auto; } }
        @keyframes linePulse { 0%,100%{opacity:0.3;transform:scaleY(0.8)} 50%{opacity:1;transform:scaleY(1)} }
      `}</style>
    </div>
  )
}
