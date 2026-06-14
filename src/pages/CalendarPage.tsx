import { useState, useMemo, useEffect, type CSSProperties } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, TrendingUp, TrendingDown, CalendarRange, Zap, Plus } from 'lucide-react'
import {
  startOfMonth, endOfMonth, startOfWeek, endOfWeek,
  eachDayOfInterval, isSameMonth, isSameDay, format, addMonths, subMonths,
  isWithinInterval, getDaysInMonth,
} from 'date-fns'
import { PageShell } from '@/components/layout/PageShell'
import { Skeleton } from '@/components/ui/GlassCard'
import { IconButton } from '@/components/ui/Button'
import { DayEditModal } from '@/components/calendar/DayEditModal'
import { DayTrendIcon } from '@/components/ui/DayTrendIcon'
import { useData } from '@/contexts/DataContext'
import { useSettings } from '@/contexts/SettingsContext'
import { useIsMobile, useSwipe } from '@/hooks/useMediaQuery'
import { t, getMonthName, getWeekdays } from '@/lib/i18n'
import { PnlAmount } from '@/components/ui/PnlAmount'
import { formatDateKey, cn } from '@/lib/utils'

function MonthSparkline({ points, tone }: { points: number[]; tone: 'up' | 'down' | 'flat' }) {
  const w = 128
  const h = 40
  if (points.length === 0) {
    return (
      <div className="ledger-spark ledger-spark--empty" aria-hidden>
        <svg viewBox={`0 0 ${w} ${h}`} className="ledger-spark-svg">
          <line x1="0" y1={h / 2} x2={w} y2={h / 2} stroke="currentColor" strokeWidth="1" strokeDasharray="4 4" opacity="0.25" />
        </svg>
      </div>
    )
  }

  const padded = points.length === 1 ? [0, points[0]] : points
  const min = Math.min(...padded, 0)
  const max = Math.max(...padded, 0)
  const range = max - min || 1
  const coords = padded.map((v, i) => {
    const x = (i / (padded.length - 1)) * w
    const y = h - 4 - ((v - min) / range) * (h - 8)
    return { x, y }
  })
  const line = coords.map((p) => `${p.x},${p.y}`).join(' ')
  const area = `0,${h} ${line} ${w},${h}`

  return (
    <div className={cn('ledger-spark', `ledger-spark--${tone}`)} aria-hidden>
      <svg viewBox={`0 0 ${w} ${h}`} className="ledger-spark-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id="ledgerSparkFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill="url(#ledgerSparkFill)" />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="3" fill="currentColor" />
      </svg>
    </div>
  )
}

function WinRateRing({ rate, tone }: { rate: number; tone: 'up' | 'down' | 'flat' }) {
  const r = 15
  const c = 2 * Math.PI * r
  const dash = (rate / 100) * c
  return (
    <div className={cn('ledger-win-ring', `ledger-win-ring--${tone}`)} aria-hidden>
      <svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />
        <circle
          cx="18" cy="18" r={r} fill="none"
          stroke="currentColor" strokeWidth="3"
          strokeDasharray={`${dash} ${c}`}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      <span className="ledger-win-ring-val">{rate}%</span>
    </div>
  )
}

export function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [searchParams] = useSearchParams()

  const { trades, getDayTotal, loading } = useData()
  const { settings } = useSettings()
  const isMobile = useIsMobile()
  const lang = settings.language
  const today = useMemo(() => new Date(), [])

  useEffect(() => {
    if (searchParams.get('add') === 'true') {
      setSelectedDate(formatDateKey(new Date()))
      setModalOpen(true)
    }
  }, [searchParams])

  const swipe = useSwipe(
    () => setCurrentDate((d) => addMonths(d, 1)),
    () => setCurrentDate((d) => subMonths(d, 1))
  )

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)
  const calStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const days = eachDayOfInterval({ start: calStart, end: calEnd })
  const isViewingCurrentMonth = isSameMonth(currentDate, today)

  const stats = useMemo(() => {
    const monthTrades = trades.filter((d) => isSameMonth(new Date(d.date), currentDate))
    const monthDays = monthTrades
      .map((d) => ({ date: d.date, pnl: d.entries.reduce((a, e) => a + e.amount, 0) }))
      .filter((d) => d.pnl !== 0)
      .sort((a, b) => a.date.localeCompare(b.date))
    const monthPnL = monthDays.reduce((s, d) => s + d.pnl, 0)
    const monthWinDays = monthDays.filter((d) => d.pnl > 0).length
    const monthTradingDays = monthDays.length
    const monthWinRate = monthTradingDays > 0 ? Math.round((monthWinDays / monthTradingDays) * 100) : 0
    const maxAbsPnL = monthDays.reduce((m, d) => Math.max(m, Math.abs(d.pnl)), 0)

    let cum = 0
    const sparkline = monthDays.map((d) => { cum += d.pnl; return cum })

    const weekStart = startOfWeek(today, { weekStartsOn: 1 })
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 })
    const weekPnL = trades
      .filter((d) => isWithinInterval(new Date(d.date), { start: weekStart, end: weekEnd }))
      .reduce((s, d) => s + d.entries.reduce((a, e) => a + e.amount, 0), 0)
    const todayPnL = getDayTotal(formatDateKey(today))
    return { monthPnL, weekPnL, todayPnL, monthTradingDays, monthWinRate, maxAbsPnL, sparkline }
  }, [trades, currentDate, today, getDayTotal])

  const monthHeat = useMemo(() => {
    const total = getDaysInMonth(currentDate)
    return Array.from({ length: total }, (_, i) => {
      const day = new Date(currentDate.getFullYear(), currentDate.getMonth(), i + 1)
      const pnl = getDayTotal(formatDateKey(day))
      return { day: i + 1, pnl, isToday: isSameDay(day, today) }
    })
  }, [currentDate, today, getDayTotal, trades])

  const monthProgress = isViewingCurrentMonth
    ? (today.getDate() / getDaysInMonth(today)) * 100
    : 0

  const weeks = useMemo(() => {
    const rows: Date[][] = []
    for (let i = 0; i < days.length; i += 7) rows.push(days.slice(i, i + 7))
    return rows
  }, [days])

  const getWeekPnL = (week: Date[]) =>
    week.reduce((s, day) => s + getDayTotal(formatDateKey(day)), 0)

  const getDayMeta = (dateKey: string) => {
    const dayTrade = trades.find((d) => d.date === dateKey)
    const entries = dayTrade?.entries.length ?? 0
    const pnl = getDayTotal(dateKey)
    return { entries, pnl, hasData: pnl !== 0 }
  }

  const weekdays = getWeekdays(lang)

  const statItems = [
    { id: 'week' as const, label: t('weekPnL', lang), tone: stats.weekPnL > 0 ? 'up' : stats.weekPnL < 0 ? 'down' : 'flat', icon: CalendarRange },
    { id: 'today' as const, label: t('todayPnL', lang), tone: stats.todayPnL > 0 ? 'up' : stats.todayPnL < 0 ? 'down' : 'flat', icon: Zap },
  ]

  const monthTone = stats.monthPnL > 0 ? 'up' : stats.monthPnL < 0 ? 'down' : 'flat'

  return (
    <>
      <PageShell
        title={t('calendar', lang)}
        subtitle={`${getMonthName(currentDate.getMonth(), lang)} ${currentDate.getFullYear()}`}
        mobileSettings
        viewport
      >
        <div {...(isMobile ? swipe : {})} className="ledger-cal">
          <div className="ledger-stats">
            <div className={cn('ledger-stats-hero panel', `ledger-stats-hero--${monthTone}`)}>
              <div className="ledger-stats-hero-icon">
                {stats.monthPnL >= 0 ? <TrendingUp size={20} strokeWidth={2.2} /> : <TrendingDown size={20} strokeWidth={2.2} />}
              </div>
              <div className="ledger-stats-hero-body">
                <span className="ledger-stats-hero-label">{t('monthPnL', lang)}</span>
                <span className="ledger-stats-hero-value">
                  <PnlAmount value={stats.monthPnL} currency={settings.currency} />
                </span>
                <div className="ledger-stats-hero-meta">
                  <span>{stats.monthTradingDays} {t('tradingDays', lang).toLowerCase()}</span>
                  <span className="ledger-stats-hero-dot" aria-hidden />
                  <span>{stats.monthWinRate}% {t('winRate', lang)}</span>
                </div>
              </div>
              <WinRateRing rate={stats.monthWinRate} tone={monthTone} />
              <MonthSparkline points={stats.sparkline} tone={monthTone} />
            </div>

            <div className="ledger-stats-side">
              {statItems.map((item) => {
                const Icon = item.icon
                return (
                  <div key={item.id} className={cn('ledger-stats-card panel', `ledger-stats-card--${item.tone}`)}>
                    <div className="ledger-stats-card-top">
                      <span className="ledger-stats-card-label">{item.label}</span>
                      <span className="ledger-stats-card-icon"><Icon size={14} strokeWidth={2.2} /></span>
                    </div>
                    <span className="ledger-stats-card-value">
                      <PnlAmount value={item.id === 'week' ? stats.weekPnL : stats.todayPnL} currency={settings.currency} />
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="ledger-board panel">
            <header className="ledger-head">
              <IconButton onClick={() => setCurrentDate((d) => subMonths(d, 1))} aria-label="Previous month">
                <ChevronLeft size={16} strokeWidth={2.5} />
              </IconButton>
              <div className="ledger-head-center">
                <div className="ledger-head-title-row">
                  <span className="ledger-head-month">{getMonthName(currentDate.getMonth(), lang)}</span>
                  <span className="ledger-head-year">{currentDate.getFullYear()}</span>
                </div>
                {isViewingCurrentMonth && (
                  <div className="ledger-head-progress" aria-hidden>
                    <div className="ledger-head-progress-fill" style={{ width: `${monthProgress}%` } as CSSProperties} />
                  </div>
                )}
              </div>
              <div className="ledger-head-actions">
                {!isViewingCurrentMonth && (
                  <button
                    type="button"
                    className="ledger-today-btn"
                    onClick={() => setCurrentDate(new Date())}
                  >
                    {t('goToToday', lang)}
                  </button>
                )}
                <IconButton onClick={() => setCurrentDate((d) => addMonths(d, 1))} aria-label="Next month">
                  <ChevronRight size={16} strokeWidth={2.5} />
                </IconButton>
              </div>
            </header>

            <div className="ledger-heat" aria-hidden>
              {monthHeat.map(({ day, pnl, isToday: isTodayCell }) => (
                <span
                  key={day}
                  className={cn(
                    'ledger-heat-cell',
                    pnl > 0 && 'ledger-heat-cell--up',
                    pnl < 0 && 'ledger-heat-cell--down',
                    isTodayCell && 'ledger-heat-cell--today',
                  )}
                  style={pnl !== 0 && stats.maxAbsPnL > 0 ? { opacity: 0.45 + (Math.abs(pnl) / stats.maxAbsPnL) * 0.55 } as CSSProperties : undefined}
                />
              ))}
            </div>

            <div className="ledger-weekdays ledger-weekdays--with-total">
              {weekdays.map((day) => (
                <span key={day} className="ledger-weekday">{day.slice(0, 2)}</span>
              ))}
              <span className="ledger-weekday ledger-weekday--total">Σ</span>
            </div>

            {loading ? (
              <div className="ledger-weeks">
                {Array.from({ length: 6 }).map((_, wi) => (
                  <div key={wi} className="ledger-week-row">
                    <div className="ledger-grid-row">
                      {Array.from({ length: 7 }).map((__, di) => (
                        <Skeleton key={di} className="rounded-[10px] h-full min-h-[48px]" />
                      ))}
                    </div>
                    <Skeleton className="ledger-week-total rounded-[10px]" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="ledger-weeks">
                {weeks.map((week, wi) => {
                  const weekPnL = getWeekPnL(week)
                  const weekTone = weekPnL > 0 ? 'up' : weekPnL < 0 ? 'down' : 'flat'
                  const isActiveWeek = week.some((day) => isSameDay(day, today))
                  return (
                    <div key={wi} className={cn('ledger-week-row', isActiveWeek && 'ledger-week-row--active')}>
                      <div className="ledger-grid-row">
                        {week.map((day) => {
                          const dateKey = formatDateKey(day)
                          const { pnl, hasData, entries } = getDayMeta(dateKey)
                          const isTodayCell = isSameDay(day, today)
                          const inMonth = isSameMonth(day, currentDate)
                          const isWeekend = day.getDay() === 0 || day.getDay() === 6
                          const heat = stats.maxAbsPnL > 0 ? Math.abs(pnl) / stats.maxAbsPnL : 0

                          return (
                            <button
                              key={dateKey}
                              type="button"
                              onClick={() => { setSelectedDate(dateKey); setModalOpen(true) }}
                              style={{ '--heat': heat } as CSSProperties}
                              className={cn(
                                'ledger-day',
                                !inMonth && 'ledger-day--out',
                                isTodayCell && 'ledger-day--today',
                                inMonth && isWeekend && 'ledger-day--wknd',
                                inMonth && !hasData && 'ledger-day--idle',
                                hasData && pnl > 0 && 'ledger-day--up',
                                hasData && pnl < 0 && 'ledger-day--down',
                              )}
                            >
                              {isTodayCell && <span className="ledger-day-pulse" aria-hidden />}
                              <div className="ledger-day-top">
                                <span className="ledger-day-num">{format(day, 'd')}</span>
                                {hasData && (
                                  <span className="ledger-day-trend" aria-hidden>
                                    <DayTrendIcon direction={pnl > 0 ? 'up' : pnl < 0 ? 'down' : 'flat'} />
                                  </span>
                                )}
                                {entries > 1 && (
                                  <span className="ledger-day-badge">{entries}</span>
                                )}
                              </div>
                              {hasData ? (
                                <span className="ledger-day-pnl">
                                  <PnlAmount value={pnl} currency={settings.currency} compact />
                                </span>
                              ) : (
                                <span className="ledger-day-add" aria-hidden><Plus size={12} strokeWidth={2.5} /></span>
                              )}
                              {hasData && (
                                <span className="ledger-day-meter" aria-hidden>
                                  <span className="ledger-day-meter-fill" />
                                </span>
                              )}
                            </button>
                          )
                        })}
                      </div>
                      <div className={cn('ledger-week-total', weekTone !== 'flat' && `ledger-week-total--${weekTone}`)}>
                        <span className="ledger-week-total-label">W{wi + 1}</span>
                        <span className="ledger-week-total-value">
                          {weekPnL !== 0 ? (
                            <PnlAmount value={weekPnL} currency={settings.currency} compact />
                          ) : '—'}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <footer className="ledger-foot" aria-hidden>
              <span className="ledger-foot-item"><i className="ledger-foot-dot ledger-foot-dot--up" />{t('profit', lang)}</span>
              <span className="ledger-foot-item"><i className="ledger-foot-dot ledger-foot-dot--down" />{t('loss', lang)}</span>
              <span className="ledger-foot-item"><i className="ledger-foot-dot ledger-foot-dot--today" />{t('goToToday', lang)}</span>
            </footer>
          </div>
        </div>
      </PageShell>

      {selectedDate && (
        <DayEditModal open={modalOpen} onOpenChange={setModalOpen} date={selectedDate} />
      )}
    </>
  )
}
