import { useEffect, useState } from 'react'
import { GhostLogo } from './GhostLogo'
import { cn } from '@/lib/utils'

interface SplashScreenProps {
  onFinish: () => void
}

export function SplashScreen({ onFinish }: SplashScreenProps) {
  const [phase, setPhase] = useState<'enter' | 'hold' | 'exit'>('enter')

  useEffect(() => {
    const holdTimer = window.setTimeout(() => setPhase('hold'), 400)
    const exitTimer = window.setTimeout(() => setPhase('exit'), 2200)
    const finishTimer = window.setTimeout(onFinish, 2900)

    return () => {
      window.clearTimeout(holdTimer)
      window.clearTimeout(exitTimer)
      window.clearTimeout(finishTimer)
    }
  }, [onFinish])

  return (
    <div
      className={cn(
        'splash-screen',
        phase === 'enter' && 'splash-screen--enter',
        phase === 'hold' && 'splash-screen--hold',
        phase === 'exit' && 'splash-screen--exit'
      )}
      aria-label="Ghost Notes"
      role="presentation"
    >
      <div className="splash-screen-glow splash-screen-glow--left" />
      <div className="splash-screen-glow splash-screen-glow--right" />

      <div className="splash-screen-content">
        <div className="splash-ghost-wrap">
          <GhostLogo size={56} animated />
          <span className="splash-ghost-shadow" />
        </div>
        <h1 className="splash-title">Ghost Notes</h1>
        <p className="splash-tagline">track · note · grow</p>
      </div>
    </div>
  )
}
