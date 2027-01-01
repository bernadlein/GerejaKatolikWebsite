// Civil dates represented in UTC; never parse browser-local midnight.
export const MIN_YEAR = 2026
export const MAX_YEAR = 2038
export function civilDate(year: number, month: number, day: number): Date {
  return new Date(Date.UTC(year, month - 1, day))
}
export function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10)
}
export function parseDate(key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new Error('Tanggal tidak valid')
  const date = new Date(key + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || dateKey(date) !== key) throw new Error('Tanggal tidak valid')
  return date
}
export function addDays(date: Date, count: number): Date {
  return new Date(date.getTime() + count * 86400000)
}
export function sundayOnOrAfter(date: Date): Date {
  return addDays(date, (7 - date.getUTCDay()) % 7)
}
export function todayInTimezone(timeZone: string, now = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now)
  const value = (type: string) => parts.find(part => part.type === type)?.value
  return `${value('year')}-${value('month')}-${value('day')}`
}
