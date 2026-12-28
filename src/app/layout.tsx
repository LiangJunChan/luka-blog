import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Luka - Full-Stack Engineer & AI Explorer',
  description: 'Personal space of a full-stack engineer, documenting technical practice and exploring the infinite possibilities of creativity and code.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>
}
