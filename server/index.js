import express from 'express'
import cors from 'cors'

const app = express()
const PORT = 3001

app.use(cors())
app.use(express.json())

const RATES: Record<string, number> = {
  USD: 1, EUR: 0.92, GBP: 0.79, RUB: 92.5, UAH: 41.2,
  BTC: 0.000015, ETH: 0.00028, USDT: 1, TRY: 32.1,
  CNY: 7.24, JPY: 156.3, KRW: 1385,
}

app.get('/api/rates', (_req, res) => {
  res.json(RATES)
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.post('/api/exchange/sync', (_req, res) => {
  const pnl = Math.round((Math.random() - 0.4) * 1000)
  res.json({ success: true, pnl, syncedAt: new Date().toISOString() })
})

app.listen(PORT, () => {
  console.log(`P&L Calendar API running on http://localhost:${PORT}`)
})
