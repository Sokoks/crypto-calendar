import { formatSignedParts } from '@/lib/currency'
import { cn } from '@/lib/utils'

interface PnlAmountProps {
  value: number
  currency: string
  compact?: boolean
  className?: string
  signClassName?: string
  valueClassName?: string
}

export function PnlAmount({
  value,
  currency,
  compact = false,
  className,
  signClassName,
  valueClassName,
}: PnlAmountProps) {
  const { sign, amount } = formatSignedParts(value, currency, compact)

  return (
    <span className={cn('pnl-amount', className)}>
      {sign && <span className={cn('pnl-amount-sign', signClassName)}>{sign}</span>}
      <span className={cn('pnl-amount-value', valueClassName)}>{amount}</span>
    </span>
  )
}
