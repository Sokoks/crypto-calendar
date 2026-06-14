import { cn } from '@/lib/utils'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 font-bold transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none select-none',
  {
    variants: {
      variant: {
        default:
          'rounded-[10px] text-sm text-[#041510] ' +
          'bg-gradient-to-b from-[#00FFB3] to-[#00D4A8] ' +
          'shadow-[0_4px_16px_rgba(0,245,160,0.35),inset_0_1px_0_rgba(255,255,255,0.25)] ' +
          'hover:shadow-[0_6px_24px_rgba(0,245,160,0.45)] hover:brightness-105 active:scale-[0.97]',
        secondary:
          'rounded-[10px] text-sm text-[var(--text-1)] bg-white/[0.05] border border-[var(--border)] ' +
          'hover:bg-white/[0.08] hover:border-[var(--border-light)] active:scale-[0.97]',
        destructive:
          'rounded-[10px] text-sm text-white bg-gradient-to-b from-[#FF5070] to-[#FF3864] ' +
          'shadow-[0_4px_16px_rgba(255,56,100,0.3)] hover:brightness-110 active:scale-[0.97]',
        ghost:
          'rounded-[10px] text-sm text-[var(--text-2)] hover:text-[var(--text-1)] hover:bg-white/[0.05]',
        outline:
          'rounded-[10px] text-sm border border-[var(--border)] text-[var(--text-1)] ' +
          'hover:border-[rgba(0,245,160,0.3)] hover:bg-[var(--accent-dim)]',
        sync:
          'rounded-[10px] text-sm text-[var(--accent)] font-bold ' +
          'bg-gradient-to-b from-[rgba(0,245,160,0.12)] to-[rgba(0,245,160,0.06)] ' +
          'border border-[rgba(0,245,160,0.25)] ' +
          'shadow-[0_2px_12px_rgba(0,245,160,0.1),inset_0_1px_0_rgba(0,245,160,0.15)] ' +
          'hover:from-[rgba(0,245,160,0.18)] hover:shadow-[0_4px_20px_rgba(0,245,160,0.15)] active:scale-[0.97]',
        nav:
          'rounded-[10px] w-9 h-9 p-0 text-[var(--text-2)] ' +
          'bg-white/[0.04] border border-[var(--border)] ' +
          'hover:text-[var(--accent)] hover:border-[rgba(0,245,160,0.3)] hover:bg-[var(--accent-dim)] ' +
          'hover:shadow-[0_0_14px_rgba(0,245,160,0.1)] active:scale-95',
      },
      size: {
        default: 'h-10 px-5 min-h-[40px] text-sm',
        sm: 'h-8 px-3.5 min-h-[32px] text-xs',
        lg: 'h-12 px-7 min-h-[48px] text-base',
        icon: 'h-10 w-10 p-0 min-h-[40px] min-w-[40px]',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
)

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
  )
)
Button.displayName = 'Button'

export function IconButton({ children, className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={cn(buttonVariants({ variant: 'nav', size: 'icon' }), className)} {...props}>
      {children}
    </button>
  )
}
