import * as Switch from '@radix-ui/react-switch'
import { cn } from '@/lib/utils'

interface ToggleProps {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  label?: string
}

export function Toggle({ checked, onCheckedChange, label }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-4 cursor-pointer py-3 min-h-[44px]">
      {label && <span className="text-[13px] font-semibold text-[var(--text-2)]">{label}</span>}
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          'w-11 h-[24px] rounded-full relative transition-all shrink-0',
          checked
            ? 'bg-gradient-to-r from-[#00FFB3] to-[#00D4A8] shadow-[0_2px_8px_rgba(0,245,160,0.3)]'
            : 'bg-white/[0.08] border border-[var(--border)]'
        )}
      >
        <Switch.Thumb className="block w-[20px] h-[20px] bg-white rounded-full shadow-md transition-transform translate-x-0.5 data-[state=checked]:translate-x-[22px]" />
      </Switch.Root>
    </label>
  )
}
