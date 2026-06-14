import { useId } from 'react'
import { cn } from '@/lib/utils'

interface GhostLogoProps {
  size?: number
  className?: string
  animated?: boolean
}

export function GhostLogo({ size = 48, className, animated }: GhostLogoProps) {
  const uid = useId().replace(/:/g, '')

  return (
    <svg
      width={size}
      height={size * 1.25}
      viewBox="0 0 64 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(animated && 'ghost-logo-float', className)}
      aria-hidden
    >
      <defs>
        <linearGradient id={`ghost-body-${uid}`} x1="32" y1="4" x2="32" y2="72" gradientUnits="userSpaceOnUse">
          <stop stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="1" stopColor="#C8D4E8" stopOpacity="0.75" />
        </linearGradient>
        <filter id={`ghost-glow-${uid}`} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M32 6C17 6 8 20 8 36V56C8 56 12 50 16 56C20 62 24 56 28 60C30 62 32 62 32 62C32 62 34 62 36 60C40 56 44 62 48 56C52 50 56 56 56 56V36C56 20 47 6 32 6Z"
        fill={`url(#ghost-body-${uid})`}
        filter={`url(#ghost-glow-${uid})`}
      />
      <ellipse cx="24" cy="34" rx="4.5" ry="5.5" fill="#0A0B0F" />
      <ellipse cx="40" cy="34" rx="4.5" ry="5.5" fill="#0A0B0F" />
      <circle cx="25.5" cy="32" r="1.6" fill="#FFFFFF" />
      <circle cx="41.5" cy="32" r="1.6" fill="#FFFFFF" />
      <ellipse cx="32" cy="44" rx="3" ry="2" fill="#0A0B0F" opacity="0.15" />
    </svg>
  )
}
