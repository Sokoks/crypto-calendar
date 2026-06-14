import { useState, useRef } from 'react'
import {
  User, Globe, DollarSign, Palette, Bell, Shield, Image,
} from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { InfoBanner } from '@/components/ui/PremiumUI'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Toggle } from '@/components/ui/Toggle'
import { SliderInput } from '@/components/ui/SliderInput'
import { LangFlag } from '@/components/ui/LangFlag'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings } from '@/contexts/SettingsContext'
import { changeNickname, changePassword, updateUserProfile } from '@/lib/auth'
import { exportToCSV, exportToJSON, importFromCSV, importFromJSON } from '@/lib/storage'
import { t, LANGUAGES } from '@/lib/i18n'
import { CURRENCIES, getCurrencySymbol } from '@/lib/currency'
import { AVATARS } from '@/types'
import type { IconStyle } from '@/types'
import { ICON_STYLES, NAV_ICON_WEIGHTS, NAV_ICON_STYLES, ACCENT_STYLES, PNL_DISPLAY_STYLES } from '@/lib/iconTheme'
import { DESIGN_PRESETS } from '@/lib/designPresets'
import { AssetIcon } from '@/components/ui/AssetIcon'
import { DayTrendIcon } from '@/components/ui/DayTrendIcon'
import { IntegrationLogo } from '@/components/integrations/IntegrationLogo'
import { PnlAmount } from '@/components/ui/PnlAmount'
import { cn } from '@/lib/utils'

const ICON_STYLE_KEYS: Record<IconStyle, Parameters<typeof t>[0]> = {
  default: 'iconStyleDefault',
  minimal: 'iconStyleMinimal',
  colorful: 'iconStyleColorful',
  mono: 'iconStyleMono',
  rounded: 'iconStyleRounded',
  neon: 'iconStyleNeon',
  flat: 'iconStyleFlat',
  brutal: 'iconStyleBrutal',
}

const NAV_STYLE_KEYS = {
  line: 'navIconLine',
  soft: 'navIconSoft',
  filled: 'navIconFilled',
} as const

const ACCENT_STYLE_KEYS = {
  glow: 'accentStyleGlow',
  flat: 'accentStyleFlat',
  outline: 'accentStyleOutline',
} as const

const PNL_STYLE_KEYS = {
  plain: 'pnlStylePlain',
  pill: 'pnlStylePill',
  underline: 'pnlStyleUnderline',
} as const

const ACCENT_PRESETS = [
  { name: 'greenNeon', color: '#00F5A0' },
  { name: 'blue', color: '#4DA6FF' },
  { name: 'purple', color: '#A78BFA' },
  { name: 'orange', color: '#FB923C' },
  { name: 'gold', color: '#FFD166' },
  { name: 'pink', color: '#F472B6' },
]

const NAV_WEIGHT_KEYS = {
  thin: 'navIconThin',
  regular: 'navIconRegular',
  bold: 'navIconBold',
} as const

const BG_THEMES = [
  { id: 'default' as const, key: 'bgThemeDefault', swatch: '#050608' },
  { id: 'darker' as const, key: 'bgThemeDarker', swatch: '#020304' },
  { id: 'oled' as const, key: 'bgThemeOled', swatch: '#000000' },
  { id: 'slate' as const, key: 'bgThemeSlate', swatch: '#0A0E14' },
  { id: 'midnight' as const, key: 'bgThemeMidnight', swatch: '#030712' },
  { id: 'warm' as const, key: 'bgThemeWarm', swatch: '#0C0A08' },
  { id: 'cyber' as const, key: 'bgThemeCyber', swatch: '#04060F' },
]

const PANEL_STYLES = [
  { id: 'glass' as const, key: 'panelGlass' },
  { id: 'solid' as const, key: 'panelSolid' },
  { id: 'outline' as const, key: 'panelOutline' },
]

const RADIUS_PRESETS = [
  { id: 'sharp' as const, key: 'radiusSharp' },
  { id: 'default' as const, key: 'radiusDefault' },
  { id: 'round' as const, key: 'radiusRound' },
]

const MONO_FONTS = [
  { id: 'jetbrains' as const, label: 'JetBrains Mono' },
  { id: 'fira' as const, label: 'Fira Code' },
  { id: 'ibm' as const, label: 'IBM Plex Mono' },
]

const SECTIONS = [
  { id: 'profile', key: 'profile' as const, icon: User },
  { id: 'language', key: 'language' as const, icon: Globe },
  { id: 'currency', key: 'currency' as const, icon: DollarSign },
  { id: 'design', key: 'design' as const, icon: Palette },
  { id: 'icons', key: 'icons' as const, icon: Image },
  { id: 'notifications', key: 'notifications' as const, icon: Bell },
  { id: 'security', key: 'security' as const, icon: Shield },
]

function CfgOpt({
  selected,
  onClick,
  children,
  className,
  ariaLabel,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  className?: string
  ariaLabel?: string
}) {
  return (
    <button
      type="button"
      className={cn('cfg-opt', selected && 'cfg-opt--active', className)}
      onClick={onClick}
      aria-label={ariaLabel}
      title={ariaLabel}
    >
      {children}
    </button>
  )
}

function CfgBlock({ title, sub, children }: { title?: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="cfg-block">
      {title && <p className="cfg-block-title">{title}</p>}
      {sub && <p className="cfg-block-sub">{sub}</p>}
      {children}
    </section>
  )
}

export function SettingsPage() {
  const { user, refreshUser } = useAuth()
  const { settings, updateSettings } = useSettings()
  const lang = settings.language
  const fileRef = useRef<HTMLInputElement>(null)

  const [newNickname, setNewNickname] = useState('')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [message, setMessage] = useState('')
  const [msgType, setMsgType] = useState<'success' | 'error'>('success')
  const [activeSection, setActiveSection] = useState('profile')

  const showMsg = (text: string, type: 'success' | 'error' = 'success') => {
    setMessage(text)
    setMsgType(type)
  }

  const handleNicknameChange = async () => {
    if (!user || !newNickname) return
    const result = await changeNickname(user.id, newNickname)
    showMsg(result.success ? t('success', lang) : t(result.error as Parameters<typeof t>[0], lang), result.success ? 'success' : 'error')
    if (result.success) { refreshUser(); setNewNickname('') }
  }

  const handlePasswordChange = async () => {
    if (!user) return
    const result = await changePassword(user.id, oldPassword, newPassword)
    showMsg(result.success ? t('success', lang) : t(result.error as Parameters<typeof t>[0], lang), result.success ? 'success' : 'error')
    if (result.success) { setOldPassword(''); setNewPassword('') }
  }

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !user) return
    const reader = new FileReader()
    reader.onload = () => {
      const content = reader.result as string
      if (file.name.endsWith('.csv')) {
        showMsg(`${t('imported', lang)}: ${importFromCSV(user.id, content)}`)
      } else {
        showMsg(importFromJSON(user.id, content) ? t('success', lang) : t('error', lang), importFromJSON(user.id, content) ? 'success' : 'error')
      }
    }
    reader.readAsText(file)
  }

  function download(userId: string, format: 'csv' | 'json') {
    const content = format === 'csv' ? exportToCSV(userId) : exportToJSON(userId)
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `pnl-export.${format}`; a.click()
    URL.revokeObjectURL(url)
  }

  const renderContent = () => {
    switch (activeSection) {
      case 'profile':
        return (
          <div className="cfg-sections">
            <CfgBlock title={t('avatar', lang)}>
              <div className="cfg-avatars">
                {AVATARS.map((a) => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => { if (user) { updateUserProfile(user.id, { avatar: a }); refreshUser() } }}
                    className={cn('cfg-avatar', user?.avatar === a && 'cfg-avatar--active')}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock>
              <div className="cfg-row">
                <Toggle
                  label={t('publicProfile', lang)}
                  checked={user?.isPublic ?? true}
                  onCheckedChange={(v) => { if (user) { updateUserProfile(user.id, { isPublic: v }); refreshUser() } }}
                />
              </div>
            </CfgBlock>

            <CfgBlock title={t('changeNickname', lang)} sub={user?.nickname}>
              <div className="cfg-form-row">
                <Input
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  placeholder={user?.nickname}
                />
                <Button onClick={handleNicknameChange}>{t('save', lang)}</Button>
              </div>
            </CfgBlock>

            <div className="cfg-divider" />

            <CfgBlock title={t('changePassword', lang)}>
              <div className="cfg-form-grid">
                <Input label={t('oldPassword', lang)} type="password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
                <Input label={t('newPassword', lang)} type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
              </div>
              <Button onClick={handlePasswordChange}>{t('changePassword', lang)}</Button>
            </CfgBlock>
          </div>
        )
      case 'language':
        return (
          <div className="cfg-sections">
            <CfgBlock title={t('language', lang)}>
              <div className="cfg-grid cfg-grid--lang">
                {LANGUAGES.map((l) => (
                  <CfgOpt
                    key={l.code}
                    selected={settings.language === l.code}
                    onClick={() => updateSettings({ language: l.code })}
                    className="cfg-lang-opt"
                    ariaLabel={l.name}
                  >
                    <span className="cfg-lang-code">{l.code.toUpperCase()}</span>
                    <LangFlag country={l.country} />
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>
          </div>
        )
      case 'currency':
        return (
          <div className="cfg-sections">
            <CfgBlock title={t('currency', lang)}>
              <div className="cfg-grid cfg-grid--5">
                {CURRENCIES.map((c) => (
                  <CfgOpt
                    key={c}
                    selected={settings.currency === c}
                    onClick={() => updateSettings({ currency: c })}
                    className="cfg-lang-opt"
                    ariaLabel={c}
                  >
                    <span className="cfg-lang-code">{c}</span>
                    <span className="cfg-curr-symbol">{getCurrencySymbol(c)}</span>
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>
          </div>
        )
      case 'design':
        return (
          <div className="cfg-sections">
            <CfgBlock title={t('designPresets', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {DESIGN_PRESETS.map((preset) => (
                  <CfgOpt
                    key={preset.id}
                    selected={false}
                    onClick={() => updateSettings(preset.patch)}
                    className="cfg-preset-opt"
                  >
                    <span className="cfg-preset-swatch" style={{ background: preset.swatch }} />
                    <span>{t(preset.key, lang)}</span>
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('designPreview', lang)}>
              <div className="cfg-live-preview">
                <div className="cfg-live-preview-panel panel">
                  <p className="label-xs">P&L</p>
                  <p className="cfg-preview-metric">+$2,450</p>
                  <span className="cfg-preview-btn">{t('save', lang)}</span>
                </div>
                <div className="cfg-live-preview-day ledger-day ledger-day--up">
                  <span className="ledger-day-num">7</span>
                  <DayTrendIcon direction="up" />
                  <span className="ledger-day-pnl">
                    <PnlAmount value={120} currency={settings.currency} compact />
                  </span>
                </div>
                <div className="cfg-live-preview-icons">
                  <AssetIcon symbol="BTC" />
                  <IntegrationLogo kind="exchange" name="Binance" size="sm" />
                </div>
              </div>
              <p className="cfg-preview-meta">
                {settings.panelStyle} · {settings.backgroundTheme} · {settings.accentStyle}
              </p>
            </CfgBlock>

            <CfgBlock title={t('accentColor', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {ACCENT_PRESETS.map((p) => (
                  <CfgOpt key={p.color} selected={settings.accentColor === p.color} onClick={() => updateSettings({ accentColor: p.color })}>
                    <span className="cfg-opt-swatch" style={{ background: p.color }} />
                    {t(p.name as Parameters<typeof t>[0], lang)}
                  </CfgOpt>
                ))}
              </div>
              <div className="cfg-color-pick">
                <span className="text-xs text-[var(--text-3)]">{t('customColor', lang)}</span>
                <input type="color" value={settings.accentColor} onChange={(e) => updateSettings({ accentColor: e.target.value })} />
              </div>
            </CfgBlock>

            <CfgBlock title={t('backgroundTheme', lang)}>
              <div className="cfg-grid cfg-grid--4">
                {BG_THEMES.map((theme) => (
                  <CfgOpt key={theme.id} selected={settings.backgroundTheme === theme.id} onClick={() => updateSettings({ backgroundTheme: theme.id })}>
                    <span className="cfg-opt-swatch" style={{ background: theme.swatch }} />
                    {t(theme.key as Parameters<typeof t>[0], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('accentStyle', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {ACCENT_STYLES.map((s) => (
                  <CfgOpt key={s} selected={settings.accentStyle === s} onClick={() => updateSettings({ accentStyle: s })}>
                    {t(ACCENT_STYLE_KEYS[s], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('pnlDisplayStyle', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {PNL_DISPLAY_STYLES.map((s) => (
                  <CfgOpt key={s} selected={settings.pnlDisplayStyle === s} onClick={() => updateSettings({ pnlDisplayStyle: s })}>
                    {t(PNL_STYLE_KEYS[s], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('panelStyle', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {PANEL_STYLES.map((style) => (
                  <CfgOpt key={style.id} selected={settings.panelStyle === style.id} onClick={() => updateSettings({ panelStyle: style.id })}>
                    {t(style.key as Parameters<typeof t>[0], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('borderRadius', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {RADIUS_PRESETS.map((preset) => (
                  <CfgOpt key={preset.id} selected={settings.borderRadius === preset.id} onClick={() => updateSettings({ borderRadius: preset.id })}>
                    {t(preset.key as Parameters<typeof t>[0], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            <CfgBlock title={t('design', lang)}>
              <div className="space-y-4">
                <SliderInput label={t('surfaceContrast', lang)} value={settings.surfaceContrast} onChange={(v) => updateSettings({ surfaceContrast: v })} min={30} max={100} />
                <SliderInput label={t('glassIntensity', lang)} value={settings.glassIntensity} onChange={(v) => updateSettings({ glassIntensity: v })} min={0} max={35} />
                <SliderInput label={t('backgroundGlow', lang)} value={settings.backgroundGlow} onChange={(v) => updateSettings({ backgroundGlow: v })} min={0} max={100} />
                <SliderInput label={t('glowIntensity', lang)} value={settings.glowIntensity} onChange={(v) => updateSettings({ glowIntensity: v })} min={0} max={60} />
                <SliderInput label={t('fontScale', lang)} value={settings.fontScale} onChange={(v) => updateSettings({ fontScale: v })} min={85} max={115} />
                <SliderInput label={t('uiDensity', lang)} value={settings.uiDensity} onChange={(v) => updateSettings({ uiDensity: v })} min={80} max={120} />
                <div className="cfg-row">
                  <Toggle label={t('animations', lang)} checked={settings.animationsEnabled} onCheckedChange={(v) => updateSettings({ animationsEnabled: v })} />
                </div>
                <div className="cfg-row">
                  <Toggle label={t('compactMode', lang)} checked={settings.compactMode} onCheckedChange={(v) => updateSettings({ compactMode: v })} />
                </div>
              </div>
            </CfgBlock>

            <CfgBlock title={t('monoFont', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {MONO_FONTS.map((f) => (
                  <CfgOpt key={f.id} selected={settings.monoFont === f.id} onClick={() => updateSettings({ monoFont: f.id })}>
                    {f.label}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>
          </div>
        )
      case 'icons':
        return (
          <div className="cfg-sections">
            <CfgBlock title={t('iconsPreview', lang)}>
              <div className="cfg-icon-preview">
                <div className="cfg-icon-preview-item">
                  <span className="cfg-icon-preview-label">{t('dayIcons', lang)}</span>
                  <div className="cfg-icon-preview-row">
                    <DayTrendIcon direction="up" />
                    <DayTrendIcon direction="down" />
                    <DayTrendIcon direction="flat" />
                  </div>
                </div>
                <div className="cfg-icon-preview-item">
                  <span className="cfg-icon-preview-label">{t('assetIcons', lang)}</span>
                  <div className="cfg-icon-preview-row">
                    <AssetIcon symbol="BTC" />
                    <AssetIcon symbol="ETH" />
                    <AssetIcon symbol="SOL" />
                  </div>
                </div>
                <div className="cfg-icon-preview-item">
                  <span className="cfg-icon-preview-label">{t('exchangeIcons', lang)}</span>
                  <div className="cfg-icon-preview-row">
                    <IntegrationLogo kind="exchange" name="Binance" size="sm" />
                    <IntegrationLogo kind="exchange" name="Bybit" size="sm" />
                    <IntegrationLogo kind="wallet" name="MetaMask" size="sm" />
                  </div>
                </div>
              </div>
            </CfgBlock>

            <CfgBlock>
              <SliderInput label={t('iconSize', lang)} value={settings.iconSize} onChange={(v) => updateSettings({ iconSize: v })} min={16} max={48} />
              <SliderInput label={t('navIconSize', lang)} value={settings.navIconSize} onChange={(v) => updateSettings({ navIconSize: v })} min={16} max={32} />
            </CfgBlock>

            <CfgBlock title={t('navIcons', lang)}>
              <div className="cfg-grid cfg-grid--3">
                {NAV_ICON_STYLES.map((s) => (
                  <CfgOpt key={s} selected={settings.navIconStyle === s} onClick={() => updateSettings({ navIconStyle: s })}>
                    {t(NAV_STYLE_KEYS[s], lang)}
                  </CfgOpt>
                ))}
              </div>
              <div className="cfg-grid cfg-grid--3">
                {NAV_ICON_WEIGHTS.map((w) => (
                  <CfgOpt key={w} selected={settings.navIconWeight === w} onClick={() => updateSettings({ navIconWeight: w })}>
                    {t(NAV_WEIGHT_KEYS[w], lang)}
                  </CfgOpt>
                ))}
              </div>
            </CfgBlock>

            {(['dayIconStyle', 'exchangeIconStyle', 'assetIconStyle'] as const).map((key) => (
              <CfgBlock key={key} title={t(key.replace('IconStyle', 'Icons') as Parameters<typeof t>[0], lang)}>
                <div className="cfg-grid cfg-grid--5">
                  {ICON_STYLES.map((style) => (
                    <CfgOpt key={style} selected={settings[key] === style} onClick={() => updateSettings({ [key]: style })}>
                      {t(ICON_STYLE_KEYS[style], lang)}
                    </CfgOpt>
                  ))}
                </div>
              </CfgBlock>
            ))}
          </div>
        )
      case 'notifications':
        return (
          <div className="cfg-sections">
            <CfgBlock>
              <div className="cfg-row">
                <Toggle label={t('notifySync', lang)} checked={settings.notifications.sync} onCheckedChange={(v) => updateSettings({ notifications: { ...settings.notifications, sync: v } })} />
              </div>
              <div className="cfg-row">
                <Toggle label={t('notifyDaily', lang)} checked={settings.notifications.dailyReminder} onCheckedChange={(v) => updateSettings({ notifications: { ...settings.notifications, dailyReminder: v } })} />
              </div>
              <div className="cfg-row">
                <Toggle label={t('notifyLeaderboard', lang)} checked={settings.notifications.leaderboard} onCheckedChange={(v) => updateSettings({ notifications: { ...settings.notifications, leaderboard: v } })} />
              </div>
            </CfgBlock>
          </div>
        )
      case 'security':
        return (
          <div className="cfg-sections">
            <CfgBlock>
              <div className="cfg-row">
                <Toggle
                  label={t('hideWalletBalance', lang)}
                  checked={settings.hideWalletBalance}
                  onCheckedChange={(v) => updateSettings({ hideWalletBalance: v })}
                />
              </div>
              <div className="cfg-row">
                <Toggle label={t('twoFactor', lang)} checked={settings.twoFactorEnabled}
                  onCheckedChange={(v) => updateSettings({ twoFactorEnabled: v, twoFactorSecret: v ? 'JBSWY3DPEHPK3PXP' : '' })} />
              </div>
            </CfgBlock>
            {settings.twoFactorEnabled && (
              <CfgBlock title="TOTP Secret">
                <div className="cfg-secret">
                  <code>{settings.twoFactorSecret}</code>
                </div>
              </CfgBlock>
            )}
            <CfgBlock title={t('currentDevice', lang)}>
              <div className="cfg-device">
                <p className="cfg-device-title">{t('currentDevice', lang)}</p>
                <p className="cfg-device-sub">{navigator.userAgent.slice(0, 120)}…</p>
              </div>
            </CfgBlock>
            <CfgBlock title={`${t('exportCSV', lang)} / ${t('importCSV', lang)}`}>
              <div className="cfg-actions">
                <Button onClick={() => { if (user) download(user.id, 'csv') }}>{t('exportCSV', lang)}</Button>
                <Button variant="secondary" onClick={() => { if (user) download(user.id, 'json') }}>{t('exportJSON', lang)}</Button>
                <Button variant="outline" onClick={() => fileRef.current?.click()}>{t('importCSV', lang)}</Button>
                <input ref={fileRef} type="file" accept=".csv,.json" className="hidden" onChange={handleImport} />
              </div>
            </CfgBlock>
          </div>
        )
      default: return null
    }
  }

  return (
    <PageShell title={t('settings', lang)}>
      <div className="cfg animate-fade-up">
        <div className="cfg-nav panel">
          {SECTIONS.map(({ id, key, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setActiveSection(id); setMessage('') }}
              className={cn('cfg-chip', activeSection === id && 'cfg-chip--active')}
            >
              <Icon size={15} strokeWidth={2} />
              {t(key, lang)}
            </button>
          ))}
        </div>

        <div className="cfg-board panel">
          {message && <InfoBanner type={msgType}>{message}</InfoBanner>}
          {renderContent()}
        </div>
      </div>
    </PageShell>
  )
}
