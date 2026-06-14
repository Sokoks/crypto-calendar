import { cn } from '@/lib/utils'
import { formatCurrency, formatCompactCurrency } from '@/lib/currency'

interface StatCardProps {
  label: string
  value: number
  currency?: string
  compact?: boolean
  className?: string
  variant?: 'default' | 'inline'
}

export function StatCard({ label, value, currency = 'USD', compact, className, variant = 'default' }: StatCardProps) {
  const formatted = compact
    ? formatCompactCurrency(value, currency)
    : formatCurrency(value, currency)

  const valueColor = value > 0 ? 'pnl-positive' : value < 0 ? 'pnl-negative' : 'text-[var(--text-secondary)]'

  if (variant === 'inline') {
    return (
      <div className={cn('flex flex-col items-center justify-center flex-1 min-w-0 py-1 px-2', className)}>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)] truncate w-full text-center">
          {label}
        </span>
        <span className={cn('font-mono font-bold text-[15px] leading-tight mt-0.5 truncate w-full text-center', valueColor)}>
          {formatted}
        </span>
      </div>
    )
  }

  return (
    <div className={cn('glass-card p-4 flex flex-col justify-center gap-1.5 min-h-[72px]', className)}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label}</span>
      <span className={cn('font-mono font-bold leading-none', compact ? 'text-base' : 'text-xl', valueColor)}>
        {formatted}
      </span>
    </div>
  )
}

interface StatCardPlainProps {
  label: string
  value: string | number
  suffix?: string
  color?: 'green' | 'blue' | 'white'
  className?: string
}

export function StatCardPlain({ label, value, suffix, color = 'white', className }: StatCardPlainProps) {
  const colorClass = {
    green: 'pnl-positive',
    blue: 'text-[var(--accent-blue)]',
    white: 'text-[var(--text-primary)]',
  }[color]

  return (
    <div className={cn('glass-card p-4 flex flex-col justify-center gap-1.5 min-h-[72px]', className)}>
      <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">{label}</span>
      <span className={cn('font-mono font-bold text-xl leading-none', colorClass)}>
        {value}{suffix}
      </span>
    </div>
  )
}

/** Horizontal stats bar for calendar page */
export function StatsBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('glass-card flex items-stretch divide-x divide-[var(--border)] shrink-0', className)}>
      {children}
    </div>
  )
}
