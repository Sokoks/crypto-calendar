import type { AppSettings } from '@/types'
import { applyIconTheme } from '@/lib/iconTheme'

const BG_THEMES = {
  default: {
    base: '#050608',
    surface: '#0B0D12',
    panel: '#10131A',
    panelHover: '#141820',
    text1: '#ECEFF4',
    text2: '#8892A4',
    text3: '#505868',
  },
  darker: {
    base: '#020304',
    surface: '#06080D',
    panel: '#0A0C12',
    panelHover: '#0E1018',
    text1: '#E8ECF2',
    text2: '#7A8496',
    text3: '#454E5E',
  },
  oled: {
    base: '#000000',
    surface: '#050505',
    panel: '#0A0A0A',
    panelHover: '#121212',
    text1: '#F0F2F5',
    text2: '#8A919E',
    text3: '#555C68',
  },
  slate: {
    base: '#0A0E14',
    surface: '#111822',
    panel: '#161D28',
    panelHover: '#1C2535',
    text1: '#E4E9F0',
    text2: '#8B96A8',
    text3: '#566070',
  },
  midnight: {
    base: '#030712',
    surface: '#0A1220',
    panel: '#0F1A2E',
    panelHover: '#142238',
    text1: '#E8EEF8',
    text2: '#7B8FA8',
    text3: '#4A5C72',
  },
  warm: {
    base: '#0C0A08',
    surface: '#14100C',
    panel: '#1A1510',
    panelHover: '#221C16',
    text1: '#F2EBE3',
    text2: '#9A8E82',
    text3: '#5E564E',
  },
  cyber: {
    base: '#04060F',
    surface: '#080D1C',
    panel: '#0C1430',
    panelHover: '#101A3C',
    text1: '#EAF0FF',
    text2: '#7E8FB8',
    text3: '#4A5678',
  },
} as const

const RADIUS_PRESETS = {
  sharp: { radius: '6px', radiusSm: '4px' },
  default: { radius: '14px', radiusSm: '10px' },
  round: { radius: '20px', radiusSm: '14px' },
} as const

const MONO_FONTS = {
  jetbrains: "'JetBrains Mono', monospace",
  fira: "'Fira Code', monospace",
  ibm: "'IBM Plex Mono', monospace",
} as const

function hexToRgb(hex: string): [number, number, number] {
  const raw = hex.replace('#', '')
  const normalized =
    raw.length === 3
      ? raw.split('').map((c) => c + c).join('')
      : raw.padStart(6, '0').slice(0, 6)
  const value = parseInt(normalized, 16)
  if (Number.isNaN(value)) return [0, 245, 160]
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

export function applyThemeSettings(settings: AppSettings) {
  const root = document.documentElement
  const [r, g, b] = hexToRgb(settings.accentColor)
  const bg = BG_THEMES[settings.backgroundTheme]
  const radius = RADIUS_PRESETS[settings.borderRadius]

  const glassAlpha = settings.glassIntensity / 100
  const contrast = settings.surfaceContrast / 100
  const bgGlow = settings.backgroundGlow / 100
  const glowAlpha = Math.min(settings.glowIntensity / 100, 0.6)

  root.style.setProperty('--accent', settings.accentColor)
  root.style.setProperty('--accent-green', settings.accentColor)
  root.style.setProperty('--accent-rgb', `${r}, ${g}, ${b}`)
  root.style.setProperty('--accent-dim', `rgba(${r}, ${g}, ${b}, ${0.08 + contrast * 0.1})`)
  root.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, ${0.2 + glowAlpha * 0.5})`)
  root.style.setProperty('--border-accent', `rgba(${r}, ${g}, ${b}, ${0.15 + contrast * 0.2})`)
  root.style.setProperty(
    '--shadow-glow-green',
    `0 0 ${settings.glowIntensity}px rgba(${r}, ${g}, ${b}, ${0.08 + glowAlpha * 0.25}), inset 0 1px 0 rgba(${r}, ${g}, ${b}, ${0.06 + glowAlpha * 0.12})`,
  )

  root.style.setProperty('--bg-base', bg.base)
  root.style.setProperty('--bg-surface', bg.surface)
  root.style.setProperty('--bg-panel', bg.panel)
  root.style.setProperty('--bg-panel-hover', bg.panelHover)
  root.style.setProperty('--text-1', bg.text1)
  root.style.setProperty('--text-2', bg.text2)
  root.style.setProperty('--text-3', bg.text3)

  root.style.setProperty('--glass-bg', `rgba(255,255,255,${glassAlpha})`)
  root.style.setProperty('--glass-bg-strong', `rgba(255,255,255,${Math.min(glassAlpha * 2.2, 0.22)})`)
  root.style.setProperty('--panel-bg-start', `rgba(255,255,255,${0.02 + glassAlpha * contrast * 0.6})`)
  root.style.setProperty('--panel-bg-end', `rgba(255,255,255,${0.005 + glassAlpha * contrast * 0.25})`)
  root.style.setProperty('--panel-blur', settings.panelStyle === 'glass' ? `${16 + settings.glassIntensity}px` : '0px')
  root.style.setProperty('--panel-shadow', settings.panelStyle === 'outline' ? 'none' : `0 8px 32px rgba(0,0,0,${0.25 + contrast * 0.25})`)
  root.style.setProperty('--border', `rgba(255,255,255,${0.04 + contrast * 0.04})`)
  root.style.setProperty('--border-light', `rgba(255,255,255,${0.08 + contrast * 0.06})`)

  root.style.setProperty('--bg-glow-accent', String(bgGlow * 0.14))
  root.style.setProperty('--bg-glow-blue', String(bgGlow * 0.11))
  root.style.setProperty('--glow-intensity', `${settings.glowIntensity}px`)
  root.style.setProperty('--font-scale', String(settings.fontScale / 100))
  root.style.setProperty('--ui-density', String(settings.uiDensity / 100))
  root.style.setProperty('--radius', radius.radius)
  root.style.setProperty('--radius-sm', radius.radiusSm)
  root.style.setProperty('--font-mono', MONO_FONTS[settings.monoFont])

  root.dataset.bgTheme = settings.backgroundTheme
  root.dataset.panelStyle = settings.panelStyle
  root.dataset.borderRadius = settings.borderRadius
  root.dataset.accentStyle = settings.accentStyle
  root.dataset.pnlStyle = settings.pnlDisplayStyle
  root.dataset.compact = settings.compactMode ? 'true' : 'false'
  root.dataset.animations = settings.animationsEnabled ? 'true' : 'false'

  applyIconTheme(settings)
}
