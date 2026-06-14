import { useState, useMemo } from 'react'
import { Trash2 } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button, IconButton } from '@/components/ui/Button'
import { ChipSelect } from '@/components/ui/ChipSelect'
import { useData } from '@/contexts/DataContext'
import { useSettings } from '@/contexts/SettingsContext'
import { t } from '@/lib/i18n'
import { formatCurrency } from '@/lib/currency'
import { ASSETS, EXCHANGES } from '@/types'
import { cn } from '@/lib/utils'
import { AssetIcon } from '@/components/ui/AssetIcon'
import { IntegrationLogo } from '@/components/integrations/IntegrationLogo'

interface DayEditModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  date: string
}

export function DayEditModal({ open, onOpenChange, date }: DayEditModalProps) {
  const { getDayEntries, addEntry, deleteEntry } = useData()
  const { settings } = useSettings()
  const lang = settings.language

  const [amount, setAmount] = useState('')
  const [asset, setAsset] = useState('BTC')
  const [customAsset, setCustomAsset] = useState('')
  const [exchange, setExchange] = useState('Binance')
  const [customExchange, setCustomExchange] = useState('')
  const [note, setNote] = useState('')

  const entries = getDayEntries(date)

  const parsedAmount = parseFloat(amount)
  const amountTone = amount === '' || isNaN(parsedAmount)
    ? 'neutral'
    : parsedAmount >= 0
      ? 'positive'
      : 'negative'

  const formattedDate = useMemo(
    () =>
      new Date(`${date}T12:00:00`).toLocaleDateString(lang === 'ru' ? 'ru-RU' : 'en-US', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
      }),
    [date, lang]
  )

  const currencySymbol = settings.currency === 'USD' ? '$' : settings.currency

  const resolveAsset = () => (asset === '__custom__' ? customAsset.trim() : asset)
  const resolveExchange = () => (exchange === '__custom__' ? customExchange.trim() : exchange)

  const handleSave = () => {
    const num = parseFloat(amount)
    if (isNaN(num)) return
    const finalAsset = resolveAsset()
    const finalExchange = resolveExchange()
    if (!finalAsset || !finalExchange) return

    addEntry(date, {
      amount: num,
      asset: finalAsset,
      exchange: finalExchange,
      note: note.trim(),
    })
    setAmount('')
    setNote('')
  }

  const footer = (
    <div className="day-edit-footer">
      <p className="day-edit-footer-hint">
        {entries.length} {lang === 'ru' ? 'записей за день' : 'entries today'}
      </p>
      <div className="day-edit-footer-actions">
        <Button variant="ghost" onClick={() => onOpenChange(false)} className="day-edit-footer-btn">
          {t('cancel', lang)}
        </Button>
        <button type="button" onClick={handleSave} className="day-edit-save">
          {t('save', lang)}
        </button>
      </div>
    </div>
  )

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={t('editDay', lang)}
      subtitle={<span className="day-edit-subtitle">{formattedDate}</span>}
      footer={footer}
      className="day-edit-modal"
    >
      <div className="day-edit-layout">
        <div className="day-edit-main">
          <div className={cn('day-edit-amount', `day-edit-amount--${amountTone}`)}>
            <label className="day-edit-amount-label" htmlFor="day-edit-amount">
              {t('amount', lang)}
            </label>
            <div className="day-edit-amount-field">
              <span className="day-edit-amount-symbol">{currencySymbol}</span>
              <input
                id="day-edit-amount"
                type="number"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="day-edit-amount-input"
              />
            </div>
          </div>

          <ChipSelect
            label={t('asset', lang)}
            options={[...ASSETS]}
            value={asset}
            customValue={customAsset}
            onChange={setAsset}
            onCustomChange={setCustomAsset}
            customLabel={t('custom', lang)}
            customPlaceholder="DOGE"
            columns={6}
            leading={(o) => <AssetIcon symbol={o} size="sm" />}
          />

          <ChipSelect
            label={t('exchange', lang)}
            options={[...EXCHANGES]}
            value={exchange}
            customValue={customExchange}
            onChange={setExchange}
            onCustomChange={setCustomExchange}
            customLabel={t('custom', lang)}
            customPlaceholder="My Exchange"
            columns={5}
            leading={(o) => <IntegrationLogo kind="exchange" name={o} size="sm" />}
          />

          <div className="day-edit-note">
            <label className="chip-select-label" htmlFor="day-edit-note">{t('note', lang)}</label>
            <input
              id="day-edit-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={lang === 'ru' ? 'Комментарий…' : 'Comment…'}
              className="day-edit-note-input"
            />
          </div>
        </div>

        <aside className="day-edit-side">
          <div className="day-edit-side-head">
            <h3 className="day-edit-side-title">{t('history', lang)}</h3>
            <span className="day-edit-side-count">{entries.length}</span>
          </div>
          <p className="day-edit-side-date">{date}</p>

          {entries.length === 0 ? (
            <div className="day-edit-side-empty">
              <p>{t('noEntries', lang)}</p>
              <span>{t('addEntry', lang)}</span>
            </div>
          ) : (
            <ul className="day-edit-side-list">
              {entries.map((entry) => (
                <li key={entry.id} className="day-edit-side-item">
                  <div className="day-edit-side-item-body">
                    <span className={cn('day-edit-side-pnl', entry.amount >= 0 ? 'pnl-positive' : 'pnl-negative')}>
                      {formatCurrency(entry.amount, settings.currency)}
                    </span>
                    <span className="day-edit-side-meta">
                      <AssetIcon symbol={entry.asset} size="sm" />
                      {entry.asset}
                      <IntegrationLogo kind="exchange" name={entry.exchange} size="sm" />
                      {entry.exchange}
                    </span>
                    {entry.note && <span className="day-edit-side-note">{entry.note}</span>}
                  </div>
                  <IconButton
                    onClick={() => deleteEntry(date, entry.id)}
                    className="day-edit-side-delete"
                    aria-label={t('delete', lang)}
                  >
                    <Trash2 size={13} />
                  </IconButton>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </Modal>
  )
}
