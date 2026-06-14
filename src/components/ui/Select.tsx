import { cn } from '@/lib/utils'
import { forwardRef, type SelectHTMLAttributes } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: { value: string; label: string }[]
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, options, ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <div className="field-select-wrap">
        <select ref={ref} className={cn('field-input field-select', className)} {...props}>
          {options.map((o) => (
            <option key={o.value} value={o.value} className="bg-[#10131A]">{o.label}</option>
          ))}
        </select>
      </div>
    </div>
  )
)
Select.displayName = 'Select'
