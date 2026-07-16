'use client'

import { useEffect, useRef } from 'react'

export default function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    const particleCount = 90
    const colors = ['#2FB1A1', '#2596A0', '#4CC9F0', '#48CAE4']
    const particles: Particle[] = []

    class Particle {
      x: number
      y: number
      size: number
      color: string
      speedX: number
      speedY: number
      opacity: number

      constructor(
        private cvs: HTMLCanvasElement,
        private context: CanvasRenderingContext2D,
      ) {
        this.x = Math.random() * cvs.width
        this.y = Math.random() * cvs.height
        this.size = Math.random() * 2 + 0.5
        this.color = colors[Math.floor(Math.random() * colors.length)]
        this.speedX = (Math.random() - 0.5) * 0.4
        this.speedY = (Math.random() - 0.5) * 0.4
        this.opacity = Math.random() * 0.4 + 0.2
      }

      update() {
        this.x += this.speedX
        this.y += this.speedY
        if (this.x < 0 || this.x > this.cvs.width) this.speedX *= -1
        if (this.y < 0 || this.y > this.cvs.height) this.speedY *= -1
      }

      draw() {
        this.context.beginPath()
        this.context.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        this.context.fillStyle = this.color
        this.context.globalAlpha = this.opacity
        this.context.fill()
        this.context.globalAlpha = 1
      }
    }

    for (let i = 0; i < particleCount; i++) {
      particles.push(new Particle(canvas, ctx))
    }

    const connectParticles = () => {
      const maxDistance = 130
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < maxDistance) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(47, 177, 161, ${(1 - distance / maxDistance) * 0.3})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(particle => {
        particle.update()
        particle.draw()
      })
      connectParticles()
      requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full pointer-events-none z-0"
      style={{ opacity: 0.6 }}
    />
  )
}
