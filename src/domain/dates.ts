// Datas trafegam como 'YYYY-MM-DD' no fuso de São Paulo.
const SP_FORMAT = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const DAY_MS = 86_400_000

function toUtcMs(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}

function fromUtcMs(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10)
}

export function todayISO(now: Date = new Date()): string {
  return SP_FORMAT.format(now)
}

export function addDays(iso: string, n: number): string {
  return fromUtcMs(toUtcMs(iso) + n * DAY_MS)
}

export function diffDays(a: string, b: string): number {
  return Math.round((toUtcMs(b) - toUtcMs(a)) / DAY_MS)
}

/** 0 = domingo … 6 = sábado */
export function weekdayOf(iso: string): number {
  return new Date(toUtcMs(iso)).getUTCDay()
}

/** Segunda-feira da semana do dia informado. */
export function weekStart(iso: string): string {
  const back = (weekdayOf(iso) + 6) % 7
  return addDays(iso, -back)
}

const EPOCH_MONDAY = '1970-01-05'

export function weekIndex(weekStartIso: string): number {
  return Math.floor(diffDays(EPOCH_MONDAY, weekStartIso) / 7)
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** Muda ano e mês mantendo o dia, sem cair num dia que não existe (31/02 vira 28 ou 29/02). */
export function withYearMonth(iso: string, year: number, month: number): string {
  const day = Math.min(Number(iso.slice(8, 10)), daysInMonth(year, month))
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function addMonths(iso: string, n: number): string {
  const y = Number(iso.slice(0, 4))
  const m = Number(iso.slice(5, 7)) - 1 + n
  const year = y + Math.floor(m / 12)
  const month = ((m % 12) + 12) % 12 + 1
  return withYearMonth(iso, year, month)
}
