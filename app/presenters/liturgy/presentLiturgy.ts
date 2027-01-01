import type { LiturgicalColor, LiturgicalDay, LiturgicalSeason } from '#shared/domain/liturgy/types'
import { parseDate } from '#shared/domain/liturgy/date'
const seasons: Record<LiturgicalSeason, string> = {
  advent: 'Masa Adven', christmas: 'Masa Natal', ordinary: 'Masa Biasa', lent: 'Masa Prapaskah', triduum: 'Trihari Suci', easter: 'Masa Paskah',
}
export const colorStyles: Record<LiturgicalColor, { label: string; dot: string; surface: string }> = {
  white: { label: 'Putih', dot: 'bg-white ring-1 ring-stone-400', surface: 'bg-amber-50 text-amber-950' },
  green: { label: 'Hijau', dot: 'bg-emerald-700', surface: 'bg-emerald-50 text-emerald-900' },
  purple: { label: 'Ungu', dot: 'bg-violet-700', surface: 'bg-violet-50 text-violet-900' },
  red: { label: 'Merah', dot: 'bg-red-700', surface: 'bg-red-50 text-red-900' },
  rose: { label: 'Merah muda', dot: 'bg-pink-400', surface: 'bg-pink-50 text-pink-900' },
  none: { label: 'Tidak ditetapkan', dot: 'bg-stone-400', surface: 'bg-stone-100 text-stone-800' },
}
export function formatLiturgicalDate(key: string, monthOnly = false) {
  return new Intl.DateTimeFormat('id-ID', monthOnly ? { month: 'long', year: 'numeric', timeZone: 'UTC' } : { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(parseDate(key))
}
export function presentLiturgicalDay(day: LiturgicalDay) {
  return {
    ...day, dateLabel: formatLiturgicalDate(day.date), seasonLabel: seasons[day.season],
    title: day.celebration?.title ?? seasons[day.season],
    color: colorStyles[day.celebration?.color ?? day.seasonColor],
    colorCaption: day.celebration ? 'Warna perayaan' : 'Warna dasar masa liturgi',
    readings: day.celebration?.readings ?? [],
  }
}
export type LiturgicalDayView = ReturnType<typeof presentLiturgicalDay>
