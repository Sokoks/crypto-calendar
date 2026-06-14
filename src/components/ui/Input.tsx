import { cn } from '@/lib/utils'
import { forwardRef, type InputHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  hint?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, hint, ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <input
        ref={ref}
        className={cn('field-input', error && 'field-input--error', className)}
        {...props}
      />
      {error && <p className="field-error">{error}</p>}
      {hint && !error && <p className="field-hint">{hint}</p>}
    </div>
  )
)
Input.displayName = 'Input'

export const Textarea = forwardRef<HTMLTextAreaElement, InputHTMLAttributes<HTMLTextAreaElement> & { label?: string }>(
  ({ className, label, ...props }, ref) => (
    <div className="field">
      {label && <label className="field-label">{label}</label>}
      <textarea
        ref={ref}
        className={cn('field-textarea', className)}
        {...props}
      />
    </div>
  )
)
Textarea.displayName = 'Textarea'
