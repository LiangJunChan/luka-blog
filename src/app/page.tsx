'use client'

import { useEffect, useRef, useState } from 'react'
import SpaceScene from '@/components/SpaceScene'
import Image from 'next/image'
import { LANG_STORAGE_KEY, translations, type Lang } from '@/lib/i18n'

const chapters = ['home', 'about', 'work', 'contact']

export default function Home() {
  const [lang, setLang] = useState<Lang>('en')
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [qrPinned, setQrPinned] = useState(false)
  const [qrHover, setQrHover] = useState(false)
  const qrDock = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const current = useRef(0)
  const lock = useRef(0)
  const qrVisible = qrPinned || qrHover
  const t = translations[lang]

  function changeLang(next: Lang) {
    setLang(next)
    try { localStorage.setItem(LANG_STORAGE_KEY, next) } catch {}
    document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en'
  }

  function go(index: number) {
    const next = Math.max(0, Math.min(chapters.length - 1, index))
    document.getElementById(chapters[next])?.scrollIntoView({
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
    current.current = next
    setActive(next)
    lock.current = Date.now() + 850
  }

  useEffect(() => {
    let saved: string | null = null
    try { saved = localStorage.getItem(LANG_STORAGE_KEY) } catch {}
    if (saved === 'zh' || saved === 'en') {
      setLang(saved)
      document.documentElement.lang = saved === 'zh' ? 'zh-CN' : 'en'
    }
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setPaused(media.matches)
    setReady(true)
    let wheelSum = 0
    const scroll = () => {
      if (Date.now() < lock.current) return
      const positions = chapters.map(id => document.getElementById(id)?.getBoundingClientRect().top ?? 0)
      const index = positions.reduce((best, top, i) => Math.abs(top) < Math.abs(positions[best]) ? i : best, 0)
      current.current = index
      setActive(index)
    }
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const section = document.getElementById(chapters[current.current])
      if (section && section.scrollHeight > window.innerHeight + 2) return
      event.preventDefault()
      if (Date.now() < lock.current) return
      wheelSum += event.deltaY
      if (Math.abs(wheelSum) > 35) {
        go(current.current + Math.sign(wheelSum))
        wheelSum = 0
      }
    }
    const key = (event: KeyboardEvent) => {
      if (['BUTTON', 'A', 'INPUT', 'TEXTAREA'].includes((event.target as HTMLElement)?.tagName)) return
      if (['ArrowDown', 'PageDown', ' ', 'ArrowUp', 'PageUp', 'Home', 'End'].includes(event.key)) {
        event.preventDefault()
        go(event.key === 'Home' ? 0 : event.key === 'End' ? 3 : current.current + (['ArrowDown', 'PageDown', ' '].includes(event.key) ? 1 : -1))
      }
    }
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('wheel', wheel, { passive: false })
    window.addEventListener('keydown', key)
    scroll()
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('wheel', wheel)
      window.removeEventListener('keydown', key)
    }
  }, [])

  useEffect(() => {
    if (!qrPinned) return
    const close = (event: Event) => {
      if (event.type === 'keydown') {
        if ((event as KeyboardEvent).key === 'Escape') setQrPinned(false)
        return
      }
      if (!qrDock.current?.contains(event.target as Node)) setQrPinned(false)
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [qrPinned])

  return (
    <main className={ready && paused ? 'motion-paused' : ''}>
      <SpaceScene paused={paused} active={active} lang={lang} />
      <header className="site-header">
        <a className="brand" href="#home">Luka<span>.</span></a>
        <div className="header-right">
          <nav aria-label={t.navLabel}>{t.nav.map((name, i) => <a key={name} href={'#' + chapters[i]}>{name}</a>)}</nav>
          <div className="lang-switch" role="group" aria-label={t.langLabel}>
            <span className={`lang-thumb${lang === 'zh' ? ' is-zh' : ''}`} aria-hidden="true" />
            <button type="button" className={lang === 'en' ? 'is-active' : ''} onClick={() => changeLang('en')} aria-pressed={lang === 'en'}>EN</button>
            <button type="button" className={lang === 'zh' ? 'is-active' : ''} onClick={() => changeLang('zh')} aria-pressed={lang === 'zh'}>中</button>
          </div>
        </div>
      </header>
      <section id="home" className="chapter hero">
        <div className="hero-content">
          <div className="eyebrow">{t.heroEyebrow}</div>
          <h1>LUKA</h1>
          <h2>{t.heroTagline}</h2>
          <p>{t.heroBio1}<br />{t.heroBio2}</p>
          <div className="actions">
            <button className="primary" onClick={() => go(2)}>{t.heroExplore}</button>
            <button onClick={() => go(1)}>{t.heroAbout}</button>
          </div>
        </div>
      </section>
      <section className="chapter content-chapter" id="about">
        <div className="eyebrow">{t.aboutEyebrow}</div><h2>{t.aboutTitle}</h2>
        <p className="chapter-intro">{t.aboutIntro}</p>
        <div className="cards">
          <article><h3>{t.aboutWhoTitle}</h3><p>{t.aboutWho}</p></article>
          <article><h3>{t.aboutStackTitle}</h3><p>{t.aboutStack}</p></article>
          <article><h3>{t.aboutFocusTitle}</h3><p>{t.aboutFocus}</p></article>
          <article><h3>{t.aboutPhilosophyTitle}</h3><p>{t.aboutPhilosophy}</p></article>
        </div>
      </section>
      <section className="chapter content-chapter" id="work">
        <div className="eyebrow">{t.workEyebrow}</div><h2>{t.workTitle}</h2>
        <p className="chapter-intro">{t.workIntro}</p>
        <div className="project-grid">
          <a className="project-card" href="https://github.com/LiangJunChan/ai-short-video-script" target="_blank" rel="noopener noreferrer">
            <div className="eyebrow">{t.featuredEyebrow}</div><h3>{t.featuredTitle}</h3>
            <p>{t.featuredDesc}</p>
            <div className="tags">{['React 19', 'TypeScript', 'FFmpeg', 'Docker', 'Java'].map(tag => <span key={tag}>{tag}</span>)}</div>
          </a>
          <a className="project-card" href="https://pansearch.aiguyu.top" target="_blank" rel="noopener noreferrer">
            <div className="eyebrow">{t.pansearchEyebrow}</div><h3>{t.pansearchTitle}</h3>
            <p>{t.pansearchDesc}</p>
            <div className="tags">{['Go', 'SQLite', 'Docker', 'PanSou'].map(tag => <span key={tag}>{tag}</span>)}</div>
          </a>
        </div>
      </section>
      <section className="chapter content-chapter" id="contact">
        <div className="eyebrow">{t.contactEyebrow}</div><h2>{t.contactTitle}</h2>
        <p className="chapter-intro">{t.contactIntro}</p>
        <p>{t.contactInvite}</p>
        <div className="actions">
          <a className="button" href="https://github.com/LiangJunChan" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a className="button" href="https://twitter.com/lukaliangjun" target="_blank" rel="noopener noreferrer">Twitter / X ↗</a>
          <div
            className="qr-dock"
            ref={qrDock}
            onMouseEnter={() => setQrHover(true)}
            onMouseLeave={() => setQrHover(false)}
          >
            <button
              type="button"
              className={`qr-trigger${qrVisible ? ' is-active' : ''}`}
              onClick={() => setQrPinned(v => !v)}
              onFocus={() => setQrHover(true)}
              onBlur={() => setQrHover(false)}
              aria-expanded={qrVisible}
              aria-haspopup="dialog"
              aria-controls="wechat-signal"
            >
              <svg className="qr-glyph" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M2 7V3.5A1.5 1.5 0 0 1 3.5 2H7M13 2h3.5A1.5 1.5 0 0 1 18 3.5V7M18 13v3.5a1.5 1.5 0 0 1-1.5 1.5H13M7 18H3.5A1.5 1.5 0 0 1 2 16.5V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                <rect x="5.5" y="5.5" width="3.5" height="3.5" rx=".6" fill="currentColor" />
                <rect x="11" y="5.5" width="3.5" height="3.5" rx=".6" fill="currentColor" />
                <rect x="5.5" y="11" width="3.5" height="3.5" rx=".6" fill="currentColor" />
                <path d="M11 11h1.5v1.5H11zM14 14h1.5v1.5H14zM11 14.5h1.5M14.5 11v1.5" fill="currentColor" stroke="currentColor" strokeWidth="1" />
              </svg>
              <span>{t.wechatButton}</span>
              <i className="qr-beacon" aria-hidden="true" />
            </button>
            <div
              id="wechat-signal"
              className={`qr-hologram${qrVisible ? ' is-open' : ''}`}
              role="dialog"
              aria-label={t.wechatDialogLabel}
              aria-hidden={!qrVisible}
            >
              <div className="qr-hud-corners" aria-hidden="true"><i /><i /><i /><i /></div>
              <div className="qr-signal-bar">
                <span className="qr-live"><i /> SIGNAL // WECHAT</span>
                <span className="qr-online">ONLINE</span>
              </div>
              <div className="qr-core">
                <div className="qr-aura" aria-hidden="true" />
                <div className="qr-orbit" aria-hidden="true" />
                <div className="qr-plate">
                  <Image src="/wechat-qrcode.jpg" width={160} height={160} alt={t.wechatQrAlt} />
                </div>
              </div>
              <div className="qr-meta">
                <strong>{t.wechatAccount}</strong>
                <span>{t.wechatScan}</span>
              </div>
              <div className="qr-foot">CHANNEL 04 · JUMP GATE</div>
            </div>
          </div>
        </div>
        <footer>© 2026 Luka Liang Jun CHEN</footer>
      </section>
      <div className="flight-hud"><span>0{active + 1} / {['GARGANTUA', 'STAR ROUTE', 'STELLAR SYSTEM', 'JUMP GATE'][active]}</span><button onClick={() => setPaused(!paused)}>{paused ? t.resumeMotion : t.pauseMotion}</button></div>
      <nav className="page-nav" aria-label={t.chapterNavLabel}>{t.nav.map((name, i) => <button key={name} className={active === i ? 'active' : ''} onClick={() => go(i)} aria-label={name} aria-current={active === i ? 'page' : undefined} />)}</nav>
    </main>
  )
}
