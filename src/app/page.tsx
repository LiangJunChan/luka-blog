'use client'

import { useEffect, useRef, useState } from 'react'
import SpaceScene from '@/components/SpaceScene'
import Image from 'next/image'

const chapters = ['home', 'about', 'work', 'contact']
const names = ['首页', '关于', '作品', '联系']

export default function Home() {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [qrPinned, setQrPinned] = useState(false)
  const [qrHover, setQrHover] = useState(false)
  const qrDock = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const current = useRef(0)
  const lock = useRef(0)
  const qrVisible = qrPinned || qrHover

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
      <SpaceScene paused={paused} active={active} />
      <header className="site-header">
        <a className="brand" href="#home">Luka<span>.</span></a>
        <nav aria-label="主导航">{names.map((name, i) => <a key={name} href={'#' + chapters[i]}>{name}</a>)}</nav>
      </header>
      <section id="home" className="chapter hero">
        <div className="hero-content">
          <div className="eyebrow">LUKA / INTERSTELLAR</div>
          <h1>LUKA</h1>
          <h2>在宇宙边界探索代码</h2>
          <p>全栈开发工程师 · AI 探索者<br />记录技术实践，探索创意与代码的无限可能。</p>
          <div className="actions">
            <button className="primary" onClick={() => go(2)}>探索作品 ↗</button>
            <button onClick={() => go(1)}>了解我 ↓</button>
          </div>
        </div>
      </section>
      <section className="chapter content-chapter" id="about">
        <div className="eyebrow">02 / STAR ROUTE</div><h2>关于我</h2>
        <p className="chapter-intro">离开黑洞的引力边界，沿星际航道点亮我的知识星图。</p>
        <div className="cards">
          <article><h3>我是谁</h3><p>你好！我是 Luka，一名全栈开发工程师。热爱编程，喜欢创造有价值的产品，分享学习心得和项目经验。</p></article>
          <article><h3>技术栈</h3><p>React · TypeScript · Python · Java · Docker · FFmpeg</p></article>
          <article><h3>探索方向</h3><p>AI、Web 开发、开源工具与技术分享。</p></article>
          <article><h3>我的理念</h3><p>追求简洁优雅的代码，重视用户体验和产品质量，持续学习与创造。</p></article>
        </div>
      </section>
      <section className="chapter content-chapter" id="work">
        <div className="eyebrow">03 / STELLAR SYSTEM</div><h2>作品与工具</h2>
        <p className="chapter-intro">航道抵达恒星系。每一颗轨道行星，都代表一个探索方向。</p>
        <a className="project-card" href="https://github.com/LiangJunChan/ai-short-video-script" target="_blank" rel="noopener noreferrer">
          <div className="eyebrow">FEATURED PROJECT ↗</div><h3>AI 短视频脚本平台</h3>
          <p>轻量化 AI 短视频脚本辅助平台，支持视频管理、语音识别、可视化工作流与多模型切换。</p>
          <div className="tags">{['React 19', 'TypeScript', 'FFmpeg', 'Docker', 'Java'].map(tag => <span key={tag}>{tag}</span>)}</div>
        </a>
      </section>
      <section className="chapter content-chapter" id="contact">
        <div className="eyebrow">04 / JUMP GATE</div><h2>建立连接</h2>
        <p className="chapter-intro">穿过星际跃迁门，连接下一段旅程。</p>
        <p>欢迎交流技术、项目合作，或打个招呼。</p>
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
              <span>微信公众号</span>
              <i className="qr-beacon" aria-hidden="true" />
            </button>
            <div
              id="wechat-signal"
              className={`qr-hologram${qrVisible ? ' is-open' : ''}`}
              role="dialog"
              aria-label="微信公众号二维码"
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
                  <Image src="/wechat-qrcode.jpg" width={160} height={160} alt="微信公众号「良菌写字的地方」二维码" />
                </div>
              </div>
              <div className="qr-meta">
                <strong>良菌写字的地方</strong>
                <span>微信扫一扫 · 订阅更新</span>
              </div>
              <div className="qr-foot">CHANNEL 04 · JUMP GATE</div>
            </div>
          </div>
        </div>
        <footer>© 2026 Luka Liang Jun CHEN</footer>
      </section>
      <div className="flight-hud"><span>0{active + 1} / {['GARGANTUA', 'STAR ROUTE', 'STELLAR SYSTEM', 'JUMP GATE'][active]}</span><button onClick={() => setPaused(!paused)}>{paused ? '▷ 开启动效' : 'Ⅱ 暂停动效'}</button></div>
      <nav className="page-nav" aria-label="章节导航">{names.map((name, i) => <button key={name} className={active === i ? 'active' : ''} onClick={() => go(i)} aria-label={name} aria-current={active === i ? 'page' : undefined} />)}</nav>
    </main>
  )
}
