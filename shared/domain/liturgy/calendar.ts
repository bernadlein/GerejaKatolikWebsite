import { addDays, civilDate, dateKey, parseDate, sundayOnOrAfter } from './date'
import type { LiturgicalCelebration, LiturgicalColor, LiturgicalSeason, LiturgicalDay } from './types'

// Gregorian computus (Meeus/Jones/Butcher).
export function easterSunday(year: number): Date {
  const a = year % 19, b = Math.floor(year / 100), c = year % 100
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const n = h + l - 7 * m + 114
  return civilDate(year, Math.floor(n / 31), n % 31 + 1)
}
export function adventSunday(year: number): Date {
  return sundayOnOrAfter(civilDate(year, 11, 27))
}
export function epiphany(year: number): Date {
  return sundayOnOrAfter(civilDate(year, 1, 2))
}
export function baptism(year: number): Date {
  const ep = epiphany(year)
  return addDays(ep, ep.getUTCDate() >= 7 ? 1 : 7)
}
const seasonalColors: Record<LiturgicalSeason, LiturgicalColor> = {
  advent: 'purple', christmas: 'white', ordinary: 'green', lent: 'purple', triduum: 'none', easter: 'white',
}
export function getSeason(date: Date): LiturgicalSeason {
  const year = date.getUTCFullYear()
  const easter = easterSunday(year)
  if (date >= civilDate(year, 12, 25) || date <= baptism(year)) return 'christmas'
  if (date >= adventSunday(year)) return 'advent'
  if (date >= addDays(easter, -3) && date < easter) return 'triduum'
  if (date >= easter && date <= addDays(easter, 49)) return 'easter'
  if (date >= addDays(easter, -46) && date < addDays(easter, -3)) return 'lent'
  return 'ordinary'
}
// Principal celebrations only, following the Indonesian convention for Ascension
// (Thursday) and Corpus Christi (Sunday); not a full sanctoral/diocesan calendar.
export function principalCelebrations(year: number): Record<string, LiturgicalCelebration> {
  const e = easterSunday(year), a = adventSunday(year)
  const entries: [Date, string, LiturgicalColor][] = [
    [civilDate(year, 1, 1), 'Hari Raya Santa Maria Bunda Allah', 'white'],
    [epiphany(year), 'Hari Raya Penampakan Tuhan', 'white'],
    [baptism(year), 'Pesta Pembaptisan Tuhan', 'white'],
    [addDays(e, -46), 'Rabu Abu', 'purple'],
    [addDays(e, -7), 'Minggu Palma', 'red'],
    [addDays(e, -3), 'Kamis Putih (Misa Perjamuan Tuhan)', 'white'],
    [addDays(e, -2), 'Jumat Agung', 'red'],
    [addDays(e, -1), 'Sabtu Suci (sebelum Vigili Paskah)', 'none'],
    [e, 'Hari Raya Paskah', 'white'],
    [addDays(e, 39), 'Hari Raya Kenaikan Tuhan', 'white'],
    [addDays(e, 49), 'Hari Raya Pentakosta', 'red'],
    [addDays(e, 56), 'Hari Raya Tritunggal Mahakudus', 'white'],
    [addDays(e, 63), 'Hari Raya Tubuh dan Darah Kristus', 'white'],
    [addDays(e, 68), 'Hari Raya Hati Yesus Yang Mahakudus', 'white'],
    [civilDate(year, 11, 1), 'Hari Raya Semua Orang Kudus', 'white'],
    [civilDate(year, 11, 2), 'Peringatan Arwah Semua Orang Beriman', 'purple'],
    [addDays(a, -7), 'Hari Raya Kristus Raja Semesta Alam', 'white'],
    [a, 'Minggu I Adven', 'purple'],
    [civilDate(year, 12, 25), 'Hari Raya Natal', 'white'],
  ]
  return Object.fromEntries(entries.map(([date, title, color]) => [dateKey(date), { title, color }]))
}
export function getLiturgicalDay(key: string, celebration: LiturgicalCelebration | undefined, sourceUrl: string): LiturgicalDay {
  const date = parseDate(key)
  const year = date.getUTCFullYear()
  const liturgicalYear = year + (date >= adventSunday(year) ? 1 : 0)
  const season = getSeason(date)
  const sundayCycle = (['C', 'A', 'B'] as const)[liturgicalYear % 3]!
  return { date: key, season, seasonColor: seasonalColors[season], sundayCycle, weekdayCycle: liturgicalYear % 2 ? 'I' : 'II', celebration, sourceUrl }
}
