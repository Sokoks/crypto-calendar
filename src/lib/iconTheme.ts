import type { AppSettings, IconStyle, NavIconWeight, NavIconStyle, AccentStyle, PnlDisplayStyle } from '@/types'

export const ICON_STYLES: IconStyle[] = ['default', 'minimal', 'colorful', 'mono', 'rounded', 'neon', 'flat', 'brutal']
export const NAV_ICON_WEIGHTS: NavIconWeight[] = ['thin', 'regular', 'bold']
export const NAV_ICON_STYLES: NavIconStyle[] = ['line', 'soft', 'filled']
export const ACCENT_STYLES: AccentStyle[] = ['glow', 'flat', 'outline']
export const PNL_DISPLAY_STYLES: PnlDisplayStyle[] = ['plain', 'pill', 'underline']

export const ASSET_COLORS: Record<string, string> = {
  BTC: '#F7931A',
  ETH: '#627EEA',
  SOL: '#9945FF',
  BNB: '#F0B90B',
  XRP: '#23292F',
  DOGE: '#C2A633',
  ADA: '#0033AD',
  AVAX: '#E84142',
  DOT: '#E6007A',
  MATIC: '#8247E5',
}

export const ASSET_GLYPHS: Record<string, string> = {
  BTC: '₿',
  ETH: 'Ξ',
  SOL: '◎',
  BNB: '◆',
  XRP: '✕',
  DOGE: 'Ð',
  ADA: '₳',
  AVAX: '▲',
  DOT: '●',
  MATIC: '⬡',
}

export function getNavStroke(weight: NavIconWeight, active = false): number {
  if (weight === 'thin') return active ? 2 : 1.5
  if (weight === 'bold') return active ? 2.75 : 2.25
  return active ? 2.25 : 1.75
}

export function applyIconTheme(settings: AppSettings) {
  const root = document.documentElement
  const ratio = settings.iconSize / 24
  const navRatio = settings.navIconSize / 22

  root.style.setProperty('--icon-size', `${settings.iconSize}px`)
  root.style.setProperty('--icon-size-sm', `${Math.round(settings.iconSize * 0.65)}px`)
  root.style.setProperty('--icon-size-md', `${settings.iconSize}px`)
  root.style.setProperty('--icon-size-lg', `${Math.round(settings.iconSize * 1.35)}px`)
  root.style.setProperty('--nav-icon-size', `${settings.navIconSize}px`)
  root.style.setProperty('--chip-icon-size', `${Math.round(settings.iconSize * 0.72)}px`)

  root.dataset.dayIconStyle = settings.dayIconStyle
  root.dataset.exchangeIconStyle = settings.exchangeIconStyle
  root.dataset.assetIconStyle = settings.assetIconStyle
  root.dataset.navIconWeight = settings.navIconWeight
  root.dataset.navIconStyle = settings.navIconStyle

  root.style.setProperty('--integration-logo-scale', String(ratio))
  root.style.setProperty('--nav-icon-scale', String(navRatio))
}

export function assetColor(symbol: string): string {
  return ASSET_COLORS[symbol.toUpperCase()] || '#8892A4'
}

export function assetGlyph(symbol: string): string {
  return ASSET_GLYPHS[symbol.toUpperCase()] || symbol.slice(0, 2).toUpperCase()
}
