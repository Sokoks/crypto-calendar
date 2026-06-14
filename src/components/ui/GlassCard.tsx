import { cn } from '@/lib/utils'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  glow?: 'green' | 'red' | 'accent' | 'today' | 'none'
  onClick?: () => void
  interactive?: boolean
  padding?: boolean
}

export function GlassCard({
  children,
  className,
  glow = 'none',
  onClick,
  interactive,
  padding = true,
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass-card',
        padding && 'p-5',
        interactive && 'glass-card-interactive',
        glow === 'green' && 'glow-green',
        glow === 'red' && 'glow-red',
        glow === 'accent' && 'glow-accent',
        glow === 'today' && 'glow-today',
        className
      )}
    >
      {children}
    </div>
  )
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} />
}

export function LoadingSpinner({ size = 24 }: { size?: number }) {
  return (
    <div className="spinner" style={{ width: size, height: size }} />
  )
}

export function SectionHeader({ title, action }: { title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <h2 className="font-heading text-base font-bold text-[var(--text-primary)]">{title}</h2>
      {action}
    </div>
  )
}
