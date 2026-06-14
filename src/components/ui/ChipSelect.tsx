import { cn } from '@/lib/utils'
import type { ReactNode } from 'react'

interface ChipSelectProps {
  label: string
  options: string[]
  value: string
  customValue: string
  onChange: (value: string) => void
  onCustomChange: (value: string) => void
  customLabel: string
  customPlaceholder: string
  columns?: number
  leading?: (option: string) => ReactNode
}

export function ChipSelect({
  label,
  options,
  value,
  customValue,
  onChange,
  onCustomChange,
  customLabel,
  customPlaceholder,
  columns = 5,
  leading,
}: ChipSelectProps) {
  const isCustom = value === '__custom__'

  return (
    <div className="chip-select">
      <span className="chip-select-label">{label}</span>
      <div className="chip-select-grid" style={{ ['--chip-cols' as string]: columns }}>
        {options.map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => onChange(option)}
            className={cn('chip-select-chip', !isCustom && value === option && 'chip-select-chip--active', leading && 'chip-select-chip--with-icon')}
          >
            {leading?.(option)}
            <span>{option}</span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => onChange('__custom__')}
          className={cn('chip-select-chip chip-select-chip--other', isCustom && 'chip-select-chip--active')}
        >
          {customLabel}
        </button>
      </div>
      {isCustom && (
        <input
          type="text"
          value={customValue}
          onChange={(e) => onCustomChange(e.target.value)}
          placeholder={customPlaceholder}
          className="chip-select-custom"
        />
      )}
    </div>
  )
}
