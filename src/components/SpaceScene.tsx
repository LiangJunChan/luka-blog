'use client'

import { useEffect, useRef } from 'react'
import { translations, type Lang } from '@/lib/i18n'

export default function SpaceScene({ paused, active, lang }: { paused: boolean; active: number; lang: Lang }) {
  const t = translations[lang]
  const host = useRef<HTMLDivElement>(null)
  const controller = useRef<{ setPaused: (value: boolean) => void; dispose: () => void } | null>(null)
  const pausedRef = useRef(paused)
  useEffect(() => {
    pausedRef.current = paused
    controller.current?.setPaused(paused)
  }, [paused])
  useEffect(() => {
    let cancelled = false
    import('./createSpaceRenderer').then(({ mountSpace }) => {
      if (cancelled || !host.current) return
      try { controller.current = mountSpace(host.current, pausedRef.current) } catch {
        // Keep the illustrated fallback visible if WebGL is unavailable.
      }
    }).catch(() => {})
    return () => {
      cancelled = true
      controller.current?.dispose()
      controller.current = null
    }
  }, [])
  return (
    <>
    <div className="space-backdrop" aria-hidden="true">
      <div className="star-layer" />
      <div className="scene-fallback">
        <div className={active === 0 ? 'fallback-scene selected' : 'fallback-scene'}><div className="fallback-art" /></div>
        <div className={active === 1 ? 'fallback-scene selected' : 'fallback-scene'}>
          <svg viewBox="0 0 500 420"><g fill="none" stroke="#78baff" strokeWidth="2"><path d="M70 190 L170 70 L340 100 L430 220 L290 350 L125 300 Z M170 70 L290 350 M340 100 L125 300" /></g><g fill="#d6edff" style={{ filter: 'drop-shadow(0 0 9px #6bb5ff)' }}>{[[70,190],[170,70],[340,100],[430,220],[290,350],[125,300]].map(([x,y]) => <circle key={x} cx={x} cy={y} r="8" />)}</g></svg>
        </div>
        <div className={active === 2 ? 'fallback-scene selected' : 'fallback-scene'}>
          <svg viewBox="0 0 500 420"><defs><radialGradient id="sun"><stop stopColor="#fff5b9"/><stop offset=".65" stopColor="#ffbd52"/><stop offset="1" stopColor="#ff6a22"/></radialGradient></defs><g fill="none" stroke="#79b8ff" transform="rotate(-16 250 205)">{[0,1,2].map(i => <ellipse key={i} cx="250" cy="205" rx={105+i*43} ry={38+i*24} />)}</g><circle cx="250" cy="205" r="65" fill="url(#sun)" style={{filter:'drop-shadow(0 0 22px #ff8b38)'}}/><circle cx="350" cy="165" r="12" fill="#a2eaff"/><circle cx="130" cy="235" r="14" fill="#b69bff"/></svg>
        </div>
        <div className={active === 3 ? 'fallback-scene selected' : 'fallback-scene'}>
          <svg viewBox="0 0 500 420" style={{filter:'drop-shadow(0 0 9px #4c7dff)'}}><g fill="none" stroke="#7ca7ff" transform="translate(250 210)">{[150,128,100,73,45].map((r,i) => <circle key={r} r={r} strokeWidth={i%2 ? 2 : 4} strokeDasharray={i<3 ? '80 12 20 8' : undefined}/>)}</g></svg>
        </div>
      </div>
      <div ref={host} className="space-render" />
      <div className="space-shade" />
    </div>
    <div className="orbit-labels">
      <a data-orbit-label href="https://github.com/LiangJunChan/ai-short-video-script" target="_blank" rel="noopener noreferrer">{t.orbitPlatform}</a>
      <a data-orbit-label href="#about">{t.orbitStack}</a>
      <a data-orbit-label href="#about">{t.orbitFocus}</a>
    </div>
    </>
  )
}
