import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import ParticleCanvas from '@/components/ParticleCanvas'
import ScrollProgress from '@/components/ScrollProgress'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Luka - 全栈开发者的个人空间',
  description: '全栈开发工程师，专注于技术分享与创新',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>
        <div className="glow-bg" />
        <ParticleCanvas />
        <ScrollProgress />
        <main className="relative z-10">
          {children}
        </main>
      </body>
    </html>
  )
}