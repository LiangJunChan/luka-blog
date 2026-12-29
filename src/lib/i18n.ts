export type Lang = 'en' | 'zh'

export interface Copy {
  navLabel: string
  nav: string[]
  langLabel: string
  heroEyebrow: string
  heroTagline: string
  heroBio1: string
  heroBio2: string
  heroExplore: string
  heroAbout: string
  aboutEyebrow: string
  aboutTitle: string
  aboutIntro: string
  aboutWhoTitle: string
  aboutWho: string
  aboutStackTitle: string
  aboutStack: string
  aboutFocusTitle: string
  aboutFocus: string
  aboutPhilosophyTitle: string
  aboutPhilosophy: string
  workEyebrow: string
  workTitle: string
  workIntro: string
  featuredEyebrow: string
  featuredTitle: string
  featuredDesc: string
  pansearchEyebrow: string
  pansearchTitle: string
  pansearchDesc: string
  contactEyebrow: string
  contactTitle: string
  contactIntro: string
  contactInvite: string
  wechatButton: string
  wechatDialogLabel: string
  wechatQrAlt: string
  wechatAccount: string
  wechatScan: string
  resumeMotion: string
  pauseMotion: string
  chapterNavLabel: string
  orbitPlatform: string
  orbitStack: string
  orbitFocus: string
}

export const translations: Record<Lang, Copy> = {
  en: {
    navLabel: 'Main navigation',
    nav: ['Home', 'About', 'Work', 'Contact'],
    langLabel: 'Switch language',
    heroEyebrow: 'LUKA / INTERSTELLAR',
    heroTagline: 'Exploring code at the edge of the universe',
    heroBio1: 'Full-stack engineer · AI explorer',
    heroBio2: 'Documenting technical practice and exploring the infinite possibilities where creativity meets code.',
    heroExplore: 'Explore Work ↗',
    heroAbout: 'About Me ↓',
    aboutEyebrow: '02 / STAR ROUTE',
    aboutTitle: 'About Me',
    aboutIntro: "Beyond the black hole's event horizon, I chart my knowledge constellation along the interstellar route.",
    aboutWhoTitle: 'Who I Am',
    aboutWho: "Hi, I'm Luka, a full-stack engineer. I love programming, building products that matter, and sharing what I learn along the way.",
    aboutStackTitle: 'Tech Stack',
    aboutStack: 'React · TypeScript · Python · Java · Docker · FFmpeg',
    aboutFocusTitle: 'Exploration',
    aboutFocus: 'AI, web development, open-source tools, and technical writing.',
    aboutPhilosophyTitle: 'Philosophy',
    aboutPhilosophy: 'Clean, elegant code. Thoughtful user experience. Continuous learning and making.',
    workEyebrow: '03 / STELLAR SYSTEM',
    workTitle: 'Work & Tools',
    workIntro: 'The route reaches a stellar system. Each orbiting planet represents a direction I explore.',
    featuredEyebrow: 'FEATURED PROJECT ↗',
    featuredTitle: 'AI Short Video Script Platform',
    featuredDesc: 'A lightweight AI-assisted platform for short video scripts, with video management, speech recognition, visual workflows, and multi-model switching.',
    pansearchEyebrow: 'LIVE PROJECT ↗',
    pansearchTitle: 'PanSearch',
    pansearchDesc: 'A Go + SQLite workbench for searching shared cloud-drive resources, with keyword expansion, Baidu & Quark filters, public access codes, and one-click links.',
    contactEyebrow: '04 / JUMP GATE',
    contactTitle: 'Get in Touch',
    contactIntro: 'Step through the interstellar jump gate into the next chapter.',
    contactInvite: 'Open to tech discussions, collaborations, or just saying hello.',
    wechatButton: 'WeChat',
    wechatDialogLabel: 'WeChat Official Account QR code',
    wechatQrAlt: 'QR code for WeChat Official Account "良菌写字的地方"',
    wechatAccount: '良菌写字的地方',
    wechatScan: 'Scan with WeChat · Subscribe for updates',
    resumeMotion: '▷ Resume motion',
    pauseMotion: 'Ⅱ Pause motion',
    chapterNavLabel: 'Chapter navigation',
    orbitPlatform: 'AI Short Video Script Platform ↗',
    orbitStack: 'Tech Stack ↓',
    orbitFocus: 'Exploration ↓',
  },
  zh: {
    navLabel: '主导航',
    nav: ['首页', '关于', '作品', '联系'],
    langLabel: '切换语言',
    heroEyebrow: 'LUKA / INTERSTELLAR',
    heroTagline: '在宇宙边界探索代码',
    heroBio1: '全栈开发工程师 · AI 探索者',
    heroBio2: '记录技术实践，探索创意与代码的无限可能。',
    heroExplore: '探索作品 ↗',
    heroAbout: '了解我 ↓',
    aboutEyebrow: '02 / STAR ROUTE',
    aboutTitle: '关于我',
    aboutIntro: '离开黑洞的引力边界，沿星际航道点亮我的知识星图。',
    aboutWhoTitle: '我是谁',
    aboutWho: '你好！我是 Luka，一名全栈开发工程师。热爱编程，喜欢创造有价值的产品，分享学习心得和项目经验。',
    aboutStackTitle: '技术栈',
    aboutStack: 'React · TypeScript · Python · Java · Docker · FFmpeg',
    aboutFocusTitle: '探索方向',
    aboutFocus: 'AI、Web 开发、开源工具与技术分享。',
    aboutPhilosophyTitle: '我的理念',
    aboutPhilosophy: '追求简洁优雅的代码，重视用户体验和产品质量，持续学习与创造。',
    workEyebrow: '03 / STELLAR SYSTEM',
    workTitle: '作品与工具',
    workIntro: '航道抵达恒星系。每一颗轨道行星，都代表一个探索方向。',
    featuredEyebrow: 'FEATURED PROJECT ↗',
    featuredTitle: 'AI 短视频脚本平台',
    featuredDesc: '轻量化 AI 短视频脚本辅助平台，支持视频管理、语音识别、可视化工作流与多模型切换。',
    pansearchEyebrow: 'LIVE PROJECT ↗',
    pansearchTitle: 'PanSearch',
    pansearchDesc: 'Go + SQLite 驱动的网盘分享资源搜索工作台，支持关键词扩展、百度与夸克分类筛选、公开提取码展示与一键跳转。',
    contactEyebrow: '04 / JUMP GATE',
    contactTitle: '建立连接',
    contactIntro: '穿过星际跃迁门，连接下一段旅程。',
    contactInvite: '欢迎交流技术、项目合作，或打个招呼。',
    wechatButton: '微信公众号',
    wechatDialogLabel: '微信公众号二维码',
    wechatQrAlt: '微信公众号「良菌写字的地方」二维码',
    wechatAccount: '良菌写字的地方',
    wechatScan: '微信扫一扫 · 订阅更新',
    resumeMotion: '▷ 开启动效',
    pauseMotion: 'Ⅱ 暂停动效',
    chapterNavLabel: '章节导航',
    orbitPlatform: 'AI 短视频脚本平台 ↗',
    orbitStack: '技术栈 ↓',
    orbitFocus: '探索方向 ↓',
  },
}

export const LANG_STORAGE_KEY = 'luka-lang'
