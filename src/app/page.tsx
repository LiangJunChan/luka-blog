'use client'

import { useState, useEffect, useRef } from 'react'
import { Github, Twitter, Mail, ExternalLink, ChevronDown, Sparkles, Code, Palette, Zap, MousePointer, Film, Workflow, Mic, Cpu } from 'lucide-react'
import Image from 'next/image'

// 打字机效果
function TypewriterText({ texts, speed = 100, delay = 2000 }: { texts: string[]; speed?: number; delay?: number }) {
  const [displayText, setDisplayText] = useState('')
  const [textIndex, setTextIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    const currentText = texts[textIndex]
    const timeout = setTimeout(() => {
      if (!isDeleting) {
        if (displayText.length < currentText.length) {
          setDisplayText(currentText.slice(0, displayText.length + 1))
        } else {
          setTimeout(() => setIsDeleting(true), delay)
        }
      } else {
        if (displayText.length > 0) {
          setDisplayText(displayText.slice(0, -1))
        } else {
          setIsDeleting(false)
          setTextIndex((prev) => (prev + 1) % texts.length)
        }
      }
    }, isDeleting ? speed / 2 : speed)
    return () => clearTimeout(timeout)
  }, [displayText, isDeleting, textIndex, texts, speed, delay])

  return (
    <span className="inline-block">
      {displayText}
      <span className="typewriter-cursor">|</span>
    </span>
  )
}

// 渐显动画
function FadeIn({ children, delay = 0, className = '' }: { children: React.ReactNode; delay?: number; className?: string }) {
  const [isVisible, setIsVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setIsVisible(true), delay); return () => clearTimeout(t) }, [delay])
  return (
    <div className={`transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'} ${className}`}>
      {children}
    </div>
  )
}

// 社交链接
function SocialLink({ icon: Icon, href, label }: { icon: any; href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="glass rounded-lg p-4 flex items-center space-x-3 hover-float group">
      <Icon className="w-6 h-6 text-neon-cyan group-hover:neon-text transition-all" />
      <span className="text-text-light group-hover:text-neon-cyan transition-colors">{label}</span>
    </a>
  )
}

// 微信悬浮二维码
function WeChatHover() {
  return (
    <div className="wechat-hover cursor-pointer">
      <div className="glass rounded-lg p-4 flex items-center space-x-3 hover-float group">
        <Mail className="w-6 h-6 text-neon-cyan group-hover:neon-text transition-all" />
        <span className="text-text-light group-hover:text-neon-cyan transition-colors">微信公众号</span>
        <MousePointer className="w-4 h-4 text-text-muted group-hover:text-neon-teal transition-colors" />
      </div>
      <div className="qrcode-popup">
        <div className="glass-dark rounded-xl p-4 border border-neon-cyan/30 shadow-2xl" style={{ boxShadow: '0 0 30px rgba(47, 177, 161, 0.3)' }}>
          <Image
            src="/wechat-qrcode.jpg"
            alt="微信公众号二维码"
            width={180}
            height={180}
            className="rounded-lg"
          />
          <p className="text-center text-sm text-text-muted mt-2">扫码关注公众号</p>
          <p className="text-center text-sm text-neon-cyan font-medium">良菌写字的地方</p>
        </div>
      </div>
    </div>
  )
}

const sections = ['hero', 'about', 'projects', 'contact']

export default function Home() {
  const [activeSection, setActiveSection] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleScroll = () => {
      const scrollTop = container.scrollTop
      const sectionHeight = container.clientHeight
      const index = Math.round(scrollTop / sectionHeight)
      setActiveSection(Math.min(Math.max(index, 0), sections.length - 1))
    }

    container.addEventListener('scroll', handleScroll)
    return () => container.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (index: number) => {
    const container = containerRef.current
    if (!container) return
    container.scrollTo({
      top: index * container.clientHeight,
      behavior: 'smooth'
    })
  }

  return (
    <>
      {/* 全屏滚动容器 */}
      <div ref={containerRef} className="snap-container">

        {/* ===== Hero Section ===== */}
        <section className="snap-section">
          <div className="text-center max-w-4xl mx-auto px-6">
            <FadeIn delay={200}>
              <div className="mb-6 inline-block">
                <span className="px-4 py-2 rounded-full glass text-sm text-neon-cyan neon-text-subtle">
                  👋 欢迎来到我的世界
                </span>
              </div>
            </FadeIn>

            <FadeIn delay={400}>
              <h1 className="text-5xl md:text-7xl font-bold mb-6">
                <span className="bg-clip-text text-transparent bg-neon-gradient neon-text">
                  我是 Luka
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={600}>
              <h2 className="text-2xl md:text-4xl font-bold mb-8 text-text-light">
                <TypewriterText
                  texts={['全栈开发工程师', '技术分享者', 'AI 爱好者']}
                  speed={100}
                  delay={2000}
                />
              </h2>
            </FadeIn>

            <FadeIn delay={800}>
              <p className="text-lg text-text-muted mb-12 max-w-2xl mx-auto">
                热爱技术，专注于 Web 开发领域。喜欢探索新事物，分享编程心得，
                在代码的世界里不断成长。
              </p>
            </FadeIn>

            <FadeIn delay={1000}>
              <div className="flex flex-wrap gap-4 justify-center mb-16">
                <button
                  onClick={() => scrollToSection(2)}
                  className="px-8 py-3 rounded-lg bg-neon-gradient text-space-dark font-semibold hover:opacity-90 transition-opacity neon-border cursor-pointer"
                >
                  查看我的作品
                </button>
                <button
                  onClick={() => scrollToSection(3)}
                  className="px-8 py-3 rounded-lg glass text-text-light hover:text-neon-cyan transition-colors border border-neon-cyan/30 cursor-pointer"
                >
                  联系我
                </button>
              </div>
            </FadeIn>

            <FadeIn delay={1200}>
              <div onClick={() => scrollToSection(1)} className="cursor-pointer scroll-hint inline-block">
                <ChevronDown size={32} className="text-neon-cyan" />
              </div>
            </FadeIn>
          </div>
        </section>

        {/* ===== About Section ===== */}
        <section className="snap-section">
          <div className="w-full max-w-6xl mx-auto px-6 py-12">
            <FadeIn>
              <h2 className="text-4xl md:text-5xl font-bold mb-12 text-center">
                <span className="bg-clip-text text-transparent bg-neon-gradient">关于我</span>
              </h2>
            </FadeIn>

            <div className="grid md:grid-cols-2 gap-8">
              <FadeIn delay={200}>
                <div className="glass rounded-xl p-8">
                  <div className="flex items-center mb-6">
                    <Sparkles className="w-8 h-8 text-neon-teal mr-3" />
                    <h3 className="text-2xl font-bold text-neon-teal">我是谁</h3>
                  </div>
                  <p className="text-text-muted leading-relaxed">
                    你好！我是 Luka，一名全栈开发工程师。我热爱编程，享受用代码创造有价值的产品。
                    在技术的世界里，我更喜欢做实事儿 —— 写代码、造轮子、解决问题。
                    同时，我也喜欢记录和分享我的学习心得和项目经验。
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={400}>
                <div className="glass rounded-xl p-8">
                  <div className="flex items-center mb-6">
                    <Code className="w-8 h-8 text-neon-cyan mr-3" />
                    <h3 className="text-2xl font-bold text-neon-cyan">技术栈</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {['React', 'TypeScript', 'Python', 'Java', 'Docker', 'FFmpeg'].map((skill) => (
                      <div key={skill} className="px-4 py-2 rounded-lg bg-white/5 text-text-light hover:bg-white/10 transition-colors text-sm">
                        {skill}
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>

              <FadeIn delay={600}>
                <div className="glass rounded-xl p-8">
                  <div className="flex items-center mb-6">
                    <Palette className="w-8 h-8 text-neon-blue mr-3" />
                    <h3 className="text-2xl font-bold text-neon-blue">兴趣爱好</h3>
                  </div>
                  <p className="text-text-muted leading-relaxed">
                    除了编程，我还对新技术保持强烈的好奇心。关注 AI 领域的发展，
                    尝试各种有趣的工具和产品。在业余时间，我也喜欢阅读技术博客，
                    逛逛 GitHub，探索开源世界的精彩。
                  </p>
                </div>
              </FadeIn>

              <FadeIn delay={800}>
                <div className="glass rounded-xl p-8">
                  <div className="flex items-center mb-6">
                    <Zap className="w-8 h-8 text-neon-cyan mr-3" />
                    <h3 className="text-2xl font-bold text-neon-cyan">我的理念</h3>
                  </div>
                  <p className="text-text-muted leading-relaxed">
                    相信技术改变世界，坚持"Talk is cheap, show me the code"。
                    追求简洁优雅的代码，重视用户体验和产品质量。
                    不断学习，持续进步，希望能用技术让生活变得更美好。
                  </p>
                </div>
              </FadeIn>
            </div>
          </div>
        </section>

        {/* ===== Projects Section ===== */}
        <section className="snap-section">
          <div className="w-full max-w-4xl mx-auto px-6 py-12">
            <FadeIn>
              <h2 className="text-4xl md:text-5xl font-bold mb-8 text-center">
                <span className="bg-clip-text text-transparent bg-neon-gradient">作品与工具</span>
              </h2>
            </FadeIn>

            <FadeIn delay={200}>
              <p className="text-center text-text-muted mb-10 max-w-2xl mx-auto">
                专注 AI 领域的产品开发，用技术解决实际问题。
              </p>
            </FadeIn>

            <FadeIn delay={400}>
              <a href="https://www.aiguyu.top" target="_blank" rel="noopener noreferrer" className="block glass rounded-2xl p-8 md:p-10 hover-float group cursor-pointer hover:border-neon-teal/50 transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 rounded-lg bg-neon-cyan/10">
                      <Film className="w-8 h-8 text-neon-cyan" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-neon-cyan group-hover:neon-text transition-all">
                        AI 短视频脚本平台
                      </h3>
                      <span className="text-sm text-text-muted group-hover:text-neon-blue transition-colors">
                        www.aiguyu.top
                      </span>
                    </div>
                  </div>
                  <ExternalLink size={24} className="text-gray-400 group-hover:text-neon-blue transition-colors" />
                </div>

                <p className="text-text-muted mb-6 leading-relaxed">
                  一款轻量化的 AI 短视频脚本辅助平台，帮助用户快速上传短视频、自动提取语音文案，
                  并支持可视化工作流编排（分镜脚本 → AI 文案 → AI 图片 → AI 视频 → TTS）、
                  AI 深度分析、抖音链接提取，以及多 LLM/AI provider 切换。
                </p>

                {/* 功能特性 */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="flex flex-col items-center text-center p-3 rounded-lg bg-white/5">
                    <Film className="w-5 h-5 text-neon-teal mb-2" />
                    <span className="text-sm text-text-light">视频管理</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 rounded-lg bg-white/5">
                    <Workflow className="w-5 h-5 text-neon-cyan mb-2" />
                    <span className="text-sm text-text-light">可视化工作流</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 rounded-lg bg-white/5">
                    <Mic className="w-5 h-5 text-neon-blue mb-2" />
                    <span className="text-sm text-text-light">AI 语音识别</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-3 rounded-lg bg-white/5">
                    <Cpu className="w-5 h-5 text-neon-sky mb-2" />
                    <span className="text-sm text-text-light">AI 文案/视频</span>
                  </div>
                </div>

                {/* 技术标签 */}
                <div className="flex flex-wrap gap-2">
                  {['React 19', 'TypeScript', 'SQLite', 'Tailwind CSS', 'React Flow', 'FFmpeg', 'Fun-ASR', 'Docker', 'Java'].map((tag) => (
                    <span key={tag} className="px-3 py-1 text-xs rounded-full border border-neon-cyan/30 text-neon-teal hover:bg-neon-cyan/10 transition-colors">
                      {tag}
                    </span>
                  ))}
                </div>
              </a>
            </FadeIn>
          </div>
        </section>

        {/* ===== Contact Section ===== */}
        <section className="snap-section">
          <div className="w-full max-w-4xl mx-auto px-6">
            <FadeIn>
              <h2 className="text-4xl md:text-5xl font-bold mb-10 text-center">
                <span className="bg-clip-text text-transparent bg-neon-gradient">联系方式</span>
              </h2>
            </FadeIn>

            <FadeIn delay={200}>
              <p className="text-center text-text-muted mb-10 max-w-2xl mx-auto">
                无论是技术交流、项目合作还是只是想打个招呼，我都很乐意与你联系。
                通过以下方式找到我吧！
              </p>
            </FadeIn>

            <FadeIn delay={400}>
              <div className="grid md:grid-cols-3 gap-6 mb-10">
                <SocialLink
                  icon={Github}
                  href="https://github.com/LiangJunChan"
                  label="GitHub"
                />
                <SocialLink
                  icon={Twitter}
                  href="https://twitter.com/lukaliangjun"
                  label="Twitter / X"
                />
                <WeChatHover />
              </div>
            </FadeIn>

            <FadeIn delay={600}>
              <div className="text-center">
                <p className="text-text-muted text-sm">
                  © 2026 Powered by Luka Liang Jun CHEN.
                </p>
              </div>
            </FadeIn>
          </div>
        </section>
      </div>

      {/* 右侧导航圆点 */}
      <div className="nav-dots hidden md:flex">
        {sections.map((_, index) => (
          <button
            key={index}
            onClick={() => scrollToSection(index)}
            className={`nav-dot ${activeSection === index ? 'active' : ''}`}
            aria-label={`跳转到第${index + 1}屏`}
          />
        ))}
      </div>

      {/* 左下角页码指示器 */}
      <div className="page-indicator hidden md:block">
        <span className="current">0{activeSection + 1}</span>
        <span> / 0{sections.length}</span>
      </div>
    </>
  )
}