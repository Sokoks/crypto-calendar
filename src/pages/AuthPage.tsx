import { useState, useEffect } from 'react'
import { Eye, EyeOff, Lock, User } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings } from '@/contexts/SettingsContext'
import { GhostLogo } from '@/components/brand/GhostLogo'
import { t } from '@/lib/i18n'
import { debounce, cn } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { LoadingSpinner } from '@/components/ui/GlassCard'

export function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [attempted, setAttempted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [nicknameStatus, setNicknameStatus] = useState<'idle' | 'checking' | 'available' | 'taken'>('idle')
  const [submitting, setSubmitting] = useState(false)

  const { login, register, checkNickname } = useAuth()
  const { settings } = useSettings()
  const lang = settings.language

  const checkNick = debounce(async (value: string) => {
    if (value.length < 3) { setNicknameStatus('idle'); return }
    setNicknameStatus('checking')
    const available = await checkNickname(value)
    setNicknameStatus(available ? 'available' : 'taken')
  }, 400)

  useEffect(() => {
    if (!isLogin && nickname.length >= 3) checkNick(nickname)
    else setNicknameStatus('idle')
  }, [nickname, isLogin])

  const validate = () => {
    const e: Record<string, string> = {}
    if (nickname.length < 3) e.nickname = t('nicknameTooShort', lang)
    if (password.length < 8) e.password = t('passwordTooShort', lang)
    if (!isLogin && password !== confirmPassword) e.confirmPassword = t('passwordsMismatch', lang)
    if (!isLogin && nicknameStatus === 'taken') e.nickname = t('nicknameTaken', lang)
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const switchTab = (login: boolean) => {
    setIsLogin(login)
    setErrors({})
    setAttempted(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAttempted(true)
    if (!validate()) return
    setSubmitting(true)
    setErrors({})
    const result = isLogin ? await login(nickname, password) : await register(nickname, password)
    if (!result.success && result.error) setErrors({ form: t(result.error as Parameters<typeof t>[0], lang) })
    setSubmitting(false)
  }

  const showFieldError = (key: string) => attempted && errors[key]

  return (
    <div className="auth-card animate-fade-up">
      <div className="auth-card-glow auth-card-glow--accent" />
      <div className="auth-card-glow auth-card-glow--blue" />

      <div className="auth-hero">
        <div className="auth-ghost-ring">
          <GhostLogo size={48} animated />
        </div>
        <h1 className="auth-title">{t('appName', lang)}</h1>
        <p className="auth-subtitle">{t('welcomeSub', lang)}</p>
      </div>

      <div className="auth-tabs" role="tablist">
        <div className="auth-tabs-track">
          <span
            className="auth-tabs-indicator"
            style={{ transform: isLogin ? 'translateX(0)' : 'translateX(100%)' }}
          />
          {(['login', 'register'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={(tab === 'login') === isLogin}
              onClick={() => switchTab(tab === 'login')}
              className={cn('auth-tab', (tab === 'login') === isLogin && 'auth-tab--active')}
            >
              {t(tab, lang)}
            </button>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-field">
          <label className="auth-field-label" htmlFor="auth-nickname">{t('nickname', lang)}</label>
          <div className={cn('auth-input-wrap', showFieldError('nickname') && 'auth-input-wrap--error')}>
            <User className="auth-input-icon" size={16} strokeWidth={2.25} />
            <input
              id="auth-nickname"
              className="auth-input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="CryptoTrader"
              autoComplete="username"
              autoCapitalize="off"
              spellCheck={false}
            />
          </div>
          {showFieldError('nickname') && <p className="auth-field-error">{errors.nickname}</p>}
          {!isLogin && nicknameStatus !== 'idle' && !showFieldError('nickname') && (
            <p className={cn('auth-field-hint', {
              'auth-field-hint--error': nicknameStatus === 'taken',
              'auth-field-hint--success': nicknameStatus === 'available',
            })}>
              {nicknameStatus === 'checking' && t('loading', lang)}
              {nicknameStatus === 'available' && t('nicknameAvailable', lang)}
              {nicknameStatus === 'taken' && t('nicknameTaken', lang)}
            </p>
          )}
        </div>

        <div className="auth-field">
          <label className="auth-field-label" htmlFor="auth-password">{t('password', lang)}</label>
          <div className={cn('auth-input-wrap', showFieldError('password') && 'auth-input-wrap--error')}>
            <Lock className="auth-input-icon" size={16} strokeWidth={2.25} />
            <input
              id="auth-password"
              className="auth-input auth-input--with-action"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              autoComplete={isLogin ? 'current-password' : 'new-password'}
            />
            <button
              type="button"
              className="auth-input-action"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          {showFieldError('password') && <p className="auth-field-error">{errors.password}</p>}
        </div>

        {!isLogin && (
          <div className="auth-field">
            <label className="auth-field-label" htmlFor="auth-confirm">{t('confirmPassword', lang)}</label>
            <div className={cn('auth-input-wrap', showFieldError('confirmPassword') && 'auth-input-wrap--error')}>
              <Lock className="auth-input-icon" size={16} strokeWidth={2.25} />
              <input
                id="auth-confirm"
                className="auth-input auth-input--with-action"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="new-password"
              />
              <button
                type="button"
                className="auth-input-action"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {showFieldError('confirmPassword') && <p className="auth-field-error">{errors.confirmPassword}</p>}
          </div>
        )}

        {errors.form && (
          <div className="auth-form-error">{errors.form}</div>
        )}

        <Button type="submit" className="auth-submit w-full" size="lg" disabled={submitting}>
          {submitting ? (
            <span className="flex items-center gap-2">
              <LoadingSpinner size={16} />
              {t('loading', lang)}
            </span>
          ) : (
            t(isLogin ? 'login' : 'register', lang)
          )}
        </Button>
      </form>
    </div>
  )
}
