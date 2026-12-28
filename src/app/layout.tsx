import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Luka - 全栈开发者的个人空间',
  description: '全栈开发工程师，专注于技术分享与创新',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="zh-CN"><body>{children}</body></html>
}
