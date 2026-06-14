# Crypto P&L Calendar

Полноценное крипто-трейдинг P&L Calendar приложение с dark luxury glassmorphism дизайном.

## Стек

- **Frontend:** React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui (Radix) + Recharts + Framer Motion
- **Backend:** Node.js/Express (опционально) + Supabase-ready architecture
- **Storage:** localStorage (демо) с экспортом/импортом CSV/JSON
- **PWA:** Offline-ready с service worker

## Запуск

```bash
# 1. Настрой переменные окружения
cp .env.example .env   # затем впиши свои значения в .env

# 2. Frontend
npm install
npm run dev

# Backend (опционально)
cd server && npm install && node index.js
```

Откройте http://localhost:5173

## Переменные окружения и безопасность

Все переменные хранятся в файле `.env` (он **в `.gitignore` и не попадёт в GitHub**).
Шаблон со списком нужных ключей — в `.env.example`.

| Переменная | Назначение | Публичная? |
|------------|-----------|-----------|
| `VITE_SUPABASE_URL` | URL проекта Supabase | да |
| `VITE_SUPABASE_ANON_KEY` | Публичный anon-ключ Supabase | да |
| `VITE_WALLETCONNECT_PROJECT_ID` | Project ID Reown/WalletConnect | да |

> ⚠️ **Важно:** это фронтенд на Vite. Любая переменная с префиксом `VITE_`
> вшивается в собранный JS и **видна любому в браузере**. Поэтому здесь
> допустимы только публичные ключи. Их «секретность» не защищает —
> защищают другие механизмы (см. ниже).

### Что и как защищать

- **Supabase anon-ключ** — публичный по дизайну. Обязательно включи
  **Row Level Security (RLS)** на всех таблицах, иначе данные открыты на запись/чтение.
- **WalletConnect Project ID** — публичный. Ограничь его **allowlist-ом доменов**
  в [dashboard.reown.com](https://dashboard.reown.com).
- **API-ключи бирж (Binance, Bybit и т.д.)** — вводятся пользователем в рантайме,
  в коде их нет. Никогда не хардкодь их в репозиторий.
- **service_role-ключ Supabase, пароли БД, приватные ключи** — НИКОГДА не должны
  быть во фронтенде. Только на бэкенде, в его собственном `.env`.

### Перед первым пушем в GitHub

```bash
git status            # убедись, что .env НЕ в списке отслеживаемых файлов
git check-ignore .env # должно вывести «.env» — значит он игнорируется
```

Если `.env` когда-то уже коммитился — недостаточно его удалить, нужно
**ротировать (перевыпустить) все ключи**, т.к. они останутся в истории git.

## Функции

- **Авторизация:** регистрация/вход по никнейму + пароль с проверкой уникальности
- **P&L Календарь:** glassmorphism сетка с неоновым свечением, модальное редактирование дней
- **Дашборд:** статистика, AreaChart, pie charts, таблица сделок, фильтры по периоду
- **Интеграции:** 8 бирж (API Key/Secret) + 8 кошельков + WalletConnect QR
- **Лидерборд:** сортировка, фильтры, анимации, выделение текущего пользователя
- **Настройки:** профиль, 15 языков, 20+ валют, кастомизация дизайна, 2FA, экспорт/импорт

## Адаптивность

- **Desktop (>768px):** сайдбар 240px, полноценные таблицы и grid
- **Mobile (≤768px):** bottom tab bar, компактный календарь, bottom sheet модалки, свайп месяцев

## Дизайн

- Палитра: `#0A0B0F`, `#00FFA3`, `#FF3B5C`, `#4D9EFF`
- Шрифты: Syne (заголовки), JetBrains Mono (цифры), Inter (текст)
- Liquid glass: `backdrop-filter: blur(20px)`, mesh gradient фон
