import { useState, useMemo, type CSSProperties } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from 'recharts'
import {
  TrendingUp, TrendingDown, ArrowUpCircle, ArrowDownCircle,
  Target, CalendarDays, Activity, BarChart2, PieChart as PieIcon, List,
} from 'lucide-react'
import {
  startOfDay, endOfDay, startOfWeek, endOfWeek,
  startOfMonth, endOfMonth, startOfYear, endOfYear, isWithinInterval,
} from 'date-fns'
import { PageShell } from '@/components/layout/PageShell'
import { Skeleton } from '@/components/ui/GlassCard'
import { EmptyState, ChartPlaceholder } from '@/components/ui/PremiumUI'
import { useData } from '@/contexts/DataContext'
import { useSettings } from '@/contexts/SettingsContext'
import { useIsMobile } from '@/hooks/useMediaQuery'
import { t } from '@/lib/i18n'
import { formatCurrency } from '@/lib/currency'
import { cn } from '@/lib/utils'
import type { PeriodFilter } from '@/types'

const PERIODS: PeriodFilter[] = ['day', 'week', 'month', 'year', 'all']
const DONUT_FILLS = ['#4DA6FF', '#FF3864', '#FFB020', '#A78BFA', '#F472B6']

function DashSparkline({ points, color }: { points: number[]; color: string }) {
  const w = 128
  const h = 40
  if (points.length === 0) {
    return (
      <div className="dash-spark dash-spark--empty" aria-hidden>
        <svg viewBox={`0 0 ${w} ${h}`} className="dash-spark-svg">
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
  const gradId = 'dashSparkFill'

  return (
    <div className="dash-spark" style={{ color }} aria-hidden>
      <svg viewBox={`0 0 ${w} ${h}`} className="dash-spark-svg" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.12" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <polygon points={area} fill={`url(#${gradId})`} />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={coords[coords.length - 1].x} cy={coords[coords.length - 1].y} r="3" fill="currentColor" />
      </svg>
    </div>
  )
}

function WinRateRing({ rate, color }: { rate: number; color: string }) {
  const r = 15
  const c = 2 * Math.PI * r
  const dash = (rate / 100) * c
  return (
    <div className="dash-win-ring" style={{ color }} aria-hidden>
      <svg viewBox="0 0 36 36">
        <circle cx="18" cy="18" r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="3" />
        <circle cx="18" cy="18" r={r} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray={`${dash} ${c}`} strokeLinecap="round" transform="rotate(-90 18 18)" />
      </svg>
      <span className="dash-win-ring-val">{rate.toFixed(0)}%</span>
    </div>
  )
}

export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodFilter>('month')
  const { trades, loading } = useData()
  const { settings } = useSettings()
  const isMobile = useIsMobile()
  const lang = settings.language
  const accent = settings.accentColor

  const filteredTrades = useMemo(() => {
    const now = new Date()
    const ranges: Record<PeriodFilter, { start: Date; end: Date }> = {
      day: { start: startOfDay(now), end: endOfDay(now) },
      week: { start: startOfWeek(now, { weekStartsOn: 1 }), end: endOfWeek(now, { weekStartsOn: 1 }) },
      month: { start: startOfMonth(now), end: endOfMonth(now) },
      year: { start: startOfYear(now), end: endOfYear(now) },
      all: { start: new Date(2020, 0, 1), end: now },
    }
    const { start, end } = ranges[period]
    return trades.filter((d) => isWithinInterval(new Date(d.date), { start, end }))
  }, [trades, period])

  const stats = useMemo(() => {
    const dayTotals = filteredTrades
      .map((d) => ({ date: d.date, pnl: d.entries.reduce((s, e) => s + e.amount, 0) }))
      .filter((d) => d.pnl !== 0)
      .sort((a, b) => a.date.localeCompare(b.date))

    const totalPnL = dayTotals.reduce((s, d) => s + d.pnl, 0)
    const best = dayTotals.reduce((b, d) => (d.pnl > (b?.pnl ?? -Infinity) ? d : b), dayTotals[0])
    const worst = dayTotals.reduce((w, d) => (d.pnl < (w?.pnl ?? Infinity) ? d : w), dayTotals[0])
    const winDays = dayTotals.filter((d) => d.pnl > 0).length
    const tradingDays = dayTotals.length
    const winRate = tradingDays > 0 ? (winDays / tradingDays) * 100 : 0
    const avgDaily = tradingDays > 0 ? totalPnL / tradingDays : 0

    let cum = 0
    const sparkline = dayTotals.map((d) => { cum += d.pnl; return cum })

    return { totalPnL, best, worst, winRate, tradingDays, avgDaily, dayTotals, sparkline }
  }, [filteredTrades])

  const chartData = useMemo(() =>
    stats.dayTotals.map((d) => ({ date: d.date.slice(5), pnl: d.pnl })),
    [stats.dayTotals]
  )

  const exchangeData = useMemo(() => {
    const map: Record<string, number> = {}
    filteredTrades.forEach((d) => d.entries.forEach((e) => { map[e.exchange] = (map[e.exchange] || 0) + Math.abs(e.amount) }))
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [filteredTrades])

  const assetData = useMemo(() => {
    const map: Record<string, number> = {}
    filteredTrades.forEach((d) => d.entries.forEach((e) => { map[e.asset] = (map[e.asset] || 0) + Math.abs(e.amount) }))
    return Object.entries(map).map(([name, value]) => ({ name, value }))
  }, [filteredTrades])

  const recentTrades = useMemo(() =>
    filteredTrades.flatMap((d) => d.entries.map((e) => ({ ...e, date: d.date })))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8),
    [filteredTrades]
  )

  const periodOptions = PERIODS.map((p) => ({
    id: p,
    label: { day: t('periodDay', lang), week: t('periodWeek', lang), month: t('periodMonth', lang), year: t('periodYear', lang), all: t('periodAll', lang) }[p],
  }))

  const fmt = (v: number) => formatCurrency(v, settings.currency)
  const totalTone = stats.totalPnL > 0 ? 'up' : stats.totalPnL < 0 ? 'down' : 'flat'
  const chartColor = stats.totalPnL < 0 ? '#FF3864' : accent

  const tooltipStyle = {
    background: 'rgba(16,19,26,0.95)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 10, fontSize: 12, backdropFilter: 'blur(20px)',
  }

  const kpiItems = [
    { id: 'win', label: t('winRate', lang), value: `${stats.winRate.toFixed(1)}%`, icon: Target, tone: 'blue' as const },
    { id: 'days', label: t('tradingDays', lang), value: String(stats.tradingDays), icon: CalendarDays, tone: 'neutral' as const },
    { id: 'avg', label: t('avgDailyPnL', lang), value: fmt(stats.avgDaily), icon: Activity, tone: stats.avgDaily >= 0 ? 'up' as const : 'down' as const },
    { id: 'pts', label: t('pnlChart', lang), value: chartData.length > 0 ? String(chartData.length) : '—', icon: BarChart2, tone: 'neutral' as const },
  ]

  const stripItems = [
    { id: 'best', label: t('bestDay', lang), value: fmt(stats.best?.pnl ?? 0), tone: 'up' as const, icon: ArrowUpCircle },
    { id: 'worst', label: t('worstDay', lang), value: fmt(stats.worst?.pnl ?? 0), tone: (stats.worst?.pnl ?? 0) < 0 ? 'down' as const : 'up' as const, icon: ArrowDownCircle },
  ]

  return (
    <PageShell title={isMobile ? t('statistics', lang) : t('dashboard', lang)}>
      <div className="dash animate-fade-up">
        <div className="dash-period panel">
          {periodOptions.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => setPeriod(o.id)}
              className={cn('dash-period-btn', period === o.id && 'dash-period-btn--active')}
            >
              {o.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="dash-top">
            <Skeleton className="dash-hero panel h-[120px]" />
            <div className="dash-kpis">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[72px] rounded-[14px]" />)}
            </div>
          </div>
        ) : (
          <>
            <div className="dash-top">
              <div className={cn('dash-hero panel', `dash-hero--${totalTone}`)}>
                <div className="dash-hero-icon">
                  {stats.totalPnL >= 0 ? <TrendingUp size={20} strokeWidth={2.2} /> : <TrendingDown size={20} strokeWidth={2.2} />}
                </div>
                <div className="dash-hero-body">
                  <span className="dash-hero-label">{t('totalPnL', lang)}</span>
                  <span className="dash-hero-value">{fmt(stats.totalPnL)}</span>
                  <div className="dash-hero-meta">
                    <span>{stats.tradingDays} {t('tradingDays', lang).toLowerCase()}</span>
                    <span className="dash-hero-dot" aria-hidden />
                    <span>{stats.winRate.toFixed(0)}% {t('winRate', lang)}</span>
                  </div>
                </div>
                <WinRateRing rate={stats.winRate} color={chartColor} />
                <DashSparkline points={stats.sparkline} color={chartColor} />
              </div>

              <div className="dash-kpis">
                {kpiItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <div key={item.id} className={cn('dash-kpi panel', `dash-kpi--${item.tone}`)}>
                      <div className="dash-kpi-top">
                        <span className="dash-kpi-label">{item.label}</span>
                        <span className="dash-kpi-icon"><Icon size={13} strokeWidth={2.2} /></span>
                      </div>
                      <span className="dash-kpi-value">{item.value}</span>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="dash-strip panel">
              {stripItems.map((item, i) => {
                const Icon = item.icon
                return (
                  <div key={item.id} className={cn('dash-strip-item', `dash-strip-item--${item.tone}`, i < stripItems.length - 1 && 'dash-strip-item--sep')}>
                    <div className="dash-strip-top">
                      <span className="dash-strip-label">{item.label}</span>
                      <Icon size={13} strokeWidth={2.2} className="dash-strip-icon" />
                    </div>
                    <span className="dash-strip-value">{item.value}</span>
                  </div>
                )
              })}
              <div className="dash-strip-item dash-strip-item--sep">
                <div className="dash-strip-top">
                  <span className="dash-strip-label">{t('pnlChart', lang)}</span>
                  <BarChart2 size={13} strokeWidth={2.2} className="dash-strip-icon" />
                </div>
                <span className="dash-strip-value dash-strip-value--muted">
                  {chartData.length > 0 ? `${chartData.length} ${t('periodDay', lang).toLowerCase()}` : '—'}
                </span>
              </div>
            </div>
          </>
        )}

        <div className="dash-main">
          <div className="dash-chart panel">
            <div className="dash-panel-head">
              <span className="dash-panel-title">{t('pnlChart', lang)}</span>
              {chartData.length > 0 && (
                <span className={cn('dash-chart-badge', `dash-chart-badge--${totalTone}`)}>{fmt(stats.totalPnL)}</span>
              )}
            </div>
            <div className="dash-chart-body">
              {chartData.length === 0 ? (
                <div style={{ minHeight: isMobile ? 180 : 240 }}>
                  <ChartPlaceholder />
                  <EmptyState icon={BarChart2} title={t('noData', lang)} subtitle={t('welcomeSub', lang)} />
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={isMobile ? 200 : 260}>
                  <AreaChart data={chartData} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="dashPnlGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={chartColor} stopOpacity={0.15} />
                        <stop offset="100%" stopColor={chartColor} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" stroke="#505868" fontSize={11} tickLine={false} axisLine={false} dy={6} />
                    <YAxis stroke="#505868" fontSize={11} tickLine={false} axisLine={false} width={52} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [fmt(Number(v)), 'P&L']} />
                    <Area
                      type="monotone"
                      dataKey="pnl"
                      stroke={chartColor}
                      fill="url(#dashPnlGrad)"
                      strokeWidth={2}
                      dot={false}
                      activeDot={{ r: 4, fill: chartColor, stroke: '#0B0D12', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          <div className="dash-side">
            {[ { title: t('exchanges', lang), data: exchangeData }, { title: t('asset', lang), data: assetData } ].map(({ title, data }) => (
              <div key={title} className="dash-donut panel">
                <div className="dash-panel-head">
                  <span className="dash-panel-title">{title}</span>
                </div>
                <div className="dash-donut-body">
                  {data.length === 0 ? (
                    <EmptyState icon={PieIcon} title={t('noData', lang)} />
                  ) : (
                    <>
                      <ResponsiveContainer width="100%" height={120}>
                        <PieChart>
                          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={48} innerRadius={28} paddingAngle={3} strokeWidth={0}>
                            {data.map((_, i) => (
                              <Cell key={i} fill={[accent, '#4DA6FF', '#FF3864', '#FFB020', '#A78BFA', '#F472B6'][i % 6]} />
                            ))}
                          </Pie>
                          <Tooltip contentStyle={tooltipStyle} formatter={(v) => fmt(Number(v))} />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="dash-donut-legend">
                        {data.map((d, i) => (
                          <span key={d.name} className="dash-donut-tag">
                            <i className="dash-donut-dot" style={{ background: i === 0 ? accent : DONUT_FILLS[(i - 1) % DONUT_FILLS.length] } as CSSProperties} />
                            {d.name}
                          </span>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="dash-trades panel">
          <div className="dash-panel-head">
            <span className="dash-panel-title">{t('recentTrades', lang)}</span>
          </div>
          <div className="dash-trades-body">
            {recentTrades.length === 0 ? (
              <EmptyState icon={List} title={t('noEntries', lang)} subtitle={t('addEntry', lang)} />
            ) : (
              <div className="dash-table-wrap">
                <table className="dash-table">
                  <thead>
                    <tr>
                      <th>{t('date', lang)}</th>
                      <th>P&L</th>
                      <th className="hidden sm:table-cell">{t('asset', lang)}</th>
                      <th className="hidden sm:table-cell">{t('exchange', lang)}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentTrades.map((trade) => (
                      <tr key={trade.id} className={cn(trade.amount > 0 && 'dash-table-row--up', trade.amount < 0 && 'dash-table-row--down')}>
                        <td className="dash-table-date">{trade.date}</td>
                        <td className={cn('dash-table-pnl', trade.amount > 0 && 'dash-table-pnl--up', trade.amount < 0 && 'dash-table-pnl--down')}>
                          {fmt(trade.amount)}
                        </td>
                        <td className="hidden sm:table-cell">
                          <span className="dash-table-tag">{trade.asset}</span>
                        </td>
                        <td className="hidden sm:table-cell dash-table-exchange">{trade.exchange}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  )
}
