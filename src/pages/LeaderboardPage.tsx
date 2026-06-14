import { useState, useMemo } from 'react'
import { Trophy, Users, Activity, TrendingUp } from 'lucide-react'
import { PageShell } from '@/components/layout/PageShell'
import { EmptyState } from '@/components/ui/PremiumUI'
import { useAuth } from '@/contexts/AuthContext'
import { useSettings } from '@/contexts/SettingsContext'
import { getAppData } from '@/lib/storage'
import { t } from '@/lib/i18n'
import { formatCurrency } from '@/lib/currency'
import { cn } from '@/lib/utils'
import type { PeriodFilter, LeaderboardSort } from '@/types'

const PERIODS: PeriodFilter[] = ['day', 'week', 'month', 'all']
const SORTS: LeaderboardSort[] = ['pnl', 'volume', 'winRate']

type Entry = ReturnType<typeof getAppData>['leaderboard'][number] & { pnl: number; volume: number }

function entrySpark(entry: Entry): number[] {
  const n = 12
  const seed = entry.userId.split('').reduce((a, c) => a + c.charCodeAt(0), 0)
  const target = entry.pnl
  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1)
    const wave = Math.sin(i * 1.35 + seed * 0.07) * Math.abs(target) * 0.08
    const drift = target * (0.25 + t * 0.65)
    return drift + wave * (1 - entry.winRate / 120)
  })
}

function RankSpark({ points, up }: { points: number[]; up: boolean }) {
  const w = 72
  const h = 20
  const min = Math.min(...points, 0)
  const max = Math.max(...points, 0)
  const range = max - min || 1
  const line = points
    .map((v, i) => {
      const x = (i / (points.length - 1)) * w
      const y = h - 2 - ((v - min) / range) * (h - 4)
      return `${x},${y}`
    })
    .join(' ')

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className={cn('rank-spark', up ? 'rank-spark--up' : 'rank-spark--down')} aria-hidden>
      <polyline points={line} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  )
}

function RankRow({
  entry,
  rank,
  sort,
  isMe,
  leaderPnl,
  maxVolume,
  fmt,
  pnlClass,
  youLabel,
  daysLabel,
}: {
  entry: Entry
  rank: number
  sort: LeaderboardSort
  isMe: boolean
  leaderPnl: number
  maxVolume: number
  fmt: (v: number) => string
  pnlClass: (v: number) => string
  youLabel: string
  daysLabel: string
}) {
  const sharePct = leaderPnl > 0 && entry.pnl > 0
    ? Math.round((entry.pnl / leaderPnl) * 100)
    : 0
  const volPct = maxVolume > 0 ? Math.round((entry.volume / maxVolume) * 100) : 0
  const avgDaily = entry.tradingDays > 0 ? Math.round(entry.pnl / entry.tradingDays) : 0
  const spark = entrySpark(entry)

  return (
    <div
      className={cn(
        'rank-row',
        rank === 1 && 'rank-row--t1',
        rank === 2 && 'rank-row--t2',
        rank === 3 && 'rank-row--t3',
        isMe && 'rank-row--me',
      )}
    >
      <span className={cn('rank-num', rank <= 3 && `rank-num--${rank}`)}>#{rank}</span>

      <div className="rank-user">
        <span className="rank-user-avatar">{entry.avatar}</span>
        <div className="rank-user-body">
          <div className="rank-user-top">
            <span className="rank-user-name">{entry.nickname}</span>
            {isMe && <span className="rank-you-pill">{youLabel}</span>}
          </div>
          <div className="rank-user-sub">
            <RankSpark points={spark} up={entry.pnl >= 0} />
            <span className="rank-user-stat">
              {entry.tradingDays} {daysLabel}
            </span>
            <span className="rank-user-dot" aria-hidden>·</span>
            <span className={cn('rank-user-stat', pnlClass(avgDaily))}>
              {fmt(avgDaily)}/d
            </span>
          </div>
        </div>
      </div>

      <div className="rank-share">
        <div className="rank-share-track">
          <span
            className={cn('rank-share-fill', entry.pnl < 0 && 'rank-share-fill--down')}
            style={{ width: `${entry.pnl < 0 ? Math.min(100, Math.abs(entry.pnl) / Math.max(leaderPnl, 1) * 40) : sharePct}%` }}
          />
        </div>
        <span className="rank-share-pct">
          {entry.pnl >= 0 ? `${sharePct}%` : '—'}
        </span>
      </div>

      <span className={cn('rank-cell', pnlClass(entry.pnl), sort === 'pnl' && 'rank-cell--active')}>
        {fmt(entry.pnl)}
      </span>

      <div className={cn('rank-vol-cell', sort === 'volume' && 'rank-vol-cell--active')}>
        <span className="rank-cell rank-cell--muted">{fmt(entry.volume)}</span>
        <div className="rank-vol-bar">
          <span className="rank-vol-fill" style={{ width: `${volPct}%` }} />
        </div>
      </div>

      <div className={cn('rank-wr-cell', sort === 'winRate' && 'rank-wr-cell--active')}>
        <span className="rank-cell rank-cell--wr">{entry.winRate.toFixed(1)}%</span>
        <div className="rank-wr-bar">
          <span className="rank-wr-fill" style={{ width: `${entry.winRate}%` }} />
        </div>
      </div>
    </div>
  )
}

export function LeaderboardPage() {
  const [period, setPeriod] = useState<PeriodFilter>('all')
  const [sort, setSort] = useState<LeaderboardSort>('pnl')
  const { user } = useAuth()
  const { settings } = useSettings()
  const lang = settings.language

  const entries = useMemo(() => {
    const data = getAppData()
    const multiplier = period === 'day' ? 0.05 : period === 'week' ? 0.2 : period === 'month' ? 0.5 : 1
    return [...data.leaderboard]
      .map((e) => ({
        ...e,
        pnl: Math.round(e.pnl * multiplier),
        volume: Math.round(e.volume * multiplier),
      }))
      .sort((a, b) => sort === 'pnl' ? b.pnl - a.pnl : sort === 'volume' ? b.volume - a.volume : b.winRate - a.winRate)
  }, [period, sort])

  const leader = entries[0]
  const leaderPnl = leader?.pnl ?? 0
  const maxVolume = entries.reduce((m, e) => Math.max(m, e.volume), 0)
  const totalVolume = entries.reduce((s, e) => s + e.volume, 0)
  const avgWinRate = entries.length
    ? entries.reduce((s, e) => s + e.winRate, 0) / entries.length
    : 0

  const periodLabels: Record<PeriodFilter, string> = {
    day: t('periodDay', lang),
    week: t('periodWeek', lang),
    month: t('periodMonth', lang),
    year: t('periodYear', lang),
    all: t('periodAll', lang),
  }
  const periodOptions = PERIODS.map((p) => ({ id: p, label: periodLabels[p] }))

  const sortOptions = SORTS.map((s) => ({
    id: s,
    label: { pnl: t('sortByPnL', lang), volume: t('sortByVolume', lang), winRate: t('sortByWinRate', lang) }[s],
  }))

  const fmt = (v: number) => formatCurrency(v, settings.currency)
  const pnlClass = (v: number) => v >= 0 ? 'rank-val--up' : 'rank-val--down'
  const daysLabel = t('tradingDays', lang).toLowerCase()

  return (
    <PageShell title={t('leaderboard', lang)}>
      <div className="rank animate-fade-up">
        <div className="rank-toolbar">
          <div className="rank-filters panel">
            {periodOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                className={cn('rank-chip', period === o.id && 'rank-chip--active')}
                onClick={() => setPeriod(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
          <div className="rank-filters panel">
            {sortOptions.map((o) => (
              <button
                key={o.id}
                type="button"
                className={cn('rank-chip', sort === o.id && 'rank-chip--active')}
                onClick={() => setSort(o.id)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        <div className="rank-board panel">
          {entries.length > 0 && leader && (
            <div className="rank-strip">
              <div className="rank-strip-item rank-strip-item--sep">
                <span className="rank-strip-label">
                  <Trophy size={11} strokeWidth={2.5} />
                  {t('rankLeader', lang)}
                </span>
                <span className="rank-strip-main">
                  <span className="rank-strip-avatar">{leader.avatar}</span>
                  <span className="rank-strip-name">{leader.nickname}</span>
                </span>
                <span className={cn('rank-strip-val', pnlClass(leader.pnl))}>{fmt(leader.pnl)}</span>
              </div>
              <div className="rank-strip-item rank-strip-item--sep">
                <span className="rank-strip-label">
                  <Users size={11} strokeWidth={2.5} />
                  {t('rankTraders', lang)}
                </span>
                <span className="rank-strip-val rank-strip-val--muted">{entries.length}</span>
              </div>
              <div className="rank-strip-item rank-strip-item--sep">
                <span className="rank-strip-label">
                  <Activity size={11} strokeWidth={2.5} />
                  {t('volume', lang)}
                </span>
                <span className="rank-strip-val rank-strip-val--muted">{fmt(totalVolume)}</span>
              </div>
              <div className="rank-strip-item">
                <span className="rank-strip-label">
                  <TrendingUp size={11} strokeWidth={2.5} />
                  {t('winRate', lang)}
                </span>
                <span className="rank-strip-val rank-strip-val--blue">{avgWinRate.toFixed(0)}%</span>
              </div>
            </div>
          )}

          {entries.length === 0 ? (
            <EmptyState icon={Trophy} title={t('noData', lang)} subtitle={t('welcomeSub', lang)} />
          ) : (
            <div className="rank-list">
              <div className="rank-list-head">
                <span>{t('rank', lang)}</span>
                <span>{t('nickname', lang)}</span>
                <span className="rank-head-num">%</span>
                <span className={cn('rank-head-num', sort === 'pnl' && 'rank-head-num--on')}>P&L</span>
                <span className={cn('rank-head-num rank-col--vol', sort === 'volume' && 'rank-head-num--on')}>{t('volume', lang)}</span>
                <span className={cn('rank-head-num rank-col--wr', sort === 'winRate' && 'rank-head-num--on')}>{t('winRate', lang)}</span>
              </div>
              {entries.map((entry, idx) => (
                <RankRow
                  key={entry.userId}
                  entry={entry}
                  rank={idx + 1}
                  sort={sort}
                  isMe={entry.userId === user?.id}
                  leaderPnl={leaderPnl}
                  maxVolume={maxVolume}
                  fmt={fmt}
                  pnlClass={pnlClass}
                  youLabel={t('you', lang)}
                  daysLabel={daysLabel}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  )
}
