import { useSettings } from '@/contexts/SettingsContext'
import { assetColor, assetGlyph } from '@/lib/iconTheme'
import { cn } from '@/lib/utils'

interface AssetIconProps {
  symbol: string
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function AssetIcon({ symbol, className, size = 'md' }: AssetIconProps) {
  const { settings } = useSettings()
  const color = assetColor(symbol)
  const glyph = assetGlyph(symbol)
  const style = settings.assetIconStyle

  return (
    <span
      className={cn(
        'asset-icon',
        `asset-icon--${style}`,
        size !== 'md' && `asset-icon--${size}`,
        className,
      )}
      style={{ '--asset-color': color } as React.CSSProperties}
      aria-hidden
    >
      {glyph}
    </span>
  )
}
