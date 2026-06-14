import { TrendingDown, TrendingUp, Minus, Circle, Zap } from 'lucide-react'
import { useSettings } from '@/contexts/SettingsContext'
import { cn } from '@/lib/utils'

interface DayTrendIconProps {
  direction: 'up' | 'down' | 'flat'
  className?: string
}

export function DayTrendIcon({ direction, className }: DayTrendIconProps) {
  const { settings } = useSettings()
  const style = settings.dayIconStyle
  const size = Math.max(8, Math.round(settings.iconSize * 0.42))

  if (style === 'minimal') {
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--minimal', `day-trend-icon--${direction}`, className)} aria-hidden>
        {direction === 'up' ? '↑' : direction === 'down' ? '↓' : '·'}
      </span>
    )
  }

  if (style === 'flat') {
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--flat', `day-trend-icon--${direction}`, className)} aria-hidden>
        {direction === 'up' ? '▲' : direction === 'down' ? '▼' : '■'}
      </span>
    )
  }

  if (style === 'brutal') {
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--brutal', `day-trend-icon--${direction}`, className)} aria-hidden>
        {direction === 'up' ? 'U' : direction === 'down' ? 'D' : '·'}
      </span>
    )
  }

  if (style === 'neon') {
    const Icon = direction === 'up' ? Zap : direction === 'down' ? TrendingDown : Minus
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--neon', `day-trend-icon--${direction}`, className)} aria-hidden>
        <Icon size={size + 1} strokeWidth={2.5} />
      </span>
    )
  }

  if (style === 'colorful') {
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--colorful', `day-trend-icon--${direction}`, className)} aria-hidden>
        <Circle size={size} fill="currentColor" strokeWidth={0} />
      </span>
    )
  }

  if (style === 'rounded') {
    const Icon = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : Minus
    return (
      <span className={cn('day-trend-icon', 'day-trend-icon--rounded', `day-trend-icon--${direction}`, className)} aria-hidden>
        <Icon size={size} strokeWidth={2.5} />
      </span>
    )
  }

  const Icon = direction === 'up' ? TrendingUp : direction === 'down' ? TrendingDown : Minus
  return (
    <span className={cn('day-trend-icon', `day-trend-icon--${style}`, `day-trend-icon--${direction}`, className)} aria-hidden>
      <Icon size={size} strokeWidth={style === 'mono' ? 2 : 2.2} />
    </span>
  )
}
