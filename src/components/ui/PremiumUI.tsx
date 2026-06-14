import { cn } from '@/lib/utils'
import type { LucideIcon } from 'lucide-react'

type MetricVariant = 'green' | 'red' | 'blue' | 'gold' | 'neutral'

interface MetricCardProps {
  label: string
  value: string
  icon: LucideIcon
  variant?: MetricVariant
  hero?: boolean
  className?: string
}

export function MetricCard({ label, value, icon: Icon, variant = 'green', hero, className }: MetricCardProps) {
  return (
    <div className={cn('metric', `metric--${variant}`, hero && 'metric-hero', className)}>
      <div className="metric-icon">
        <Icon size={16} strokeWidth={2} />
      </div>
      <div className="metric-label">{label}</div>
      <div className={cn('metric-value', !hero && 'metric-value-sm')}>{value}</div>
    </div>
  )
}

interface PanelProps {
  title?: string
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
  flush?: boolean
}

export function Panel({ title, action, children, className, flush }: PanelProps) {
  return (
    <div className={cn('panel', className)}>
      {title && (
        <div className="panel-header">
          <span className="panel-title">{title}</span>
          {action}
        </div>
      )}
      <div className={flush ? 'panel-body-flush' : 'panel-body'}>{children}</div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, subtitle }: { icon: LucideIcon; title: string; subtitle?: string }) {
  return (
    <div className="empty-state">
      <div className="empty-icon"><Icon size={24} strokeWidth={1.5} /></div>
      <p className="empty-title">{title}</p>
      {subtitle && <p className="empty-sub">{subtitle}</p>}
    </div>
  )
}

export function ChartPlaceholder() {
  return (
    <div className="chart-placeholder">
      <div className="chart-placeholder-bars">
        {[40,65,45,80,55,70,50,90,60,75,45,85].map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
    </div>
  )
}

export function PeriodTabs<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { id: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="segments">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          onClick={() => onChange(o.id)}
          className={cn('segment', value === o.id && 'segment-active')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function StatsBar({ items }: { items: { label: string; value: string; positive?: boolean | null }[] }) {
  return (
    <div className="stats-bar">
      {items.map((item) => (
        <div key={item.label} className="stats-bar-item">
          <span className="stats-bar-label">{item.label}</span>
          <span className={cn(
            'stats-bar-value',
            item.positive === true && 'pnl-positive',
            item.positive === false && 'pnl-negative',
            item.positive === null && 'text-[var(--text-2)]'
          )}>
            {item.value}
          </span>
        </div>
      ))}
    </div>
  )
}

export function StatusBadge({ connected, connectedLabel, disconnectedLabel }: { connected: boolean; connectedLabel: string; disconnectedLabel: string }) {
  return (
    <span className={cn('status-badge', connected ? 'status-badge--on' : 'status-badge--off')}>
      <span className="status-dot" />
      {connected ? connectedLabel : disconnectedLabel}
    </span>
  )
}

export function SectionNav<T extends string>({
  sections,
  active,
  onChange,
  label,
}: {
  sections: { id: T; label: string }[]
  active: T
  onChange: (id: T) => void
  label?: (id: T) => string
}) {
  return (
    <div className="section-nav">
      {sections.map((s) => (
        <button
          key={s.id}
          type="button"
          onClick={() => onChange(s.id)}
          className={cn('section-nav-item', active === s.id && 'section-nav-item--active')}
        >
          {label ? label(s.id) : s.label}
        </button>
      ))}
    </div>
  )
}

export function OptionTile({
  selected,
  onClick,
  children,
  className,
}: {
  selected?: boolean
  onClick?: () => void
  children: React.ReactNode
  className?: string
}) {
  return (
    <button type="button" onClick={onClick} className={cn('option-tile', selected && 'option-tile--selected', className)}>
      {children}
    </button>
  )
}

export function InfoBanner({ type = 'success', children }: { type?: 'success' | 'error'; children: React.ReactNode }) {
  return (
    <div className={cn('info-banner', type === 'success' ? 'info-banner--success' : 'info-banner--error')}>
      {children}
    </div>
  )
}

export function PageSection({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="page-section">
      <div className="page-section-head">
        <h2 className="page-section-title">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  )
}
