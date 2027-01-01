import { getLiturgicalDay } from '#shared/domain/liturgy/calendar'
import { civilDate, dateKey, MAX_YEAR, MIN_YEAR, parseDate } from '#shared/domain/liturgy/date'
import type { LiturgicalRepository } from '#shared/domain/liturgy/types'

export function getDay(repository: LiturgicalRepository, key: string) {
  return getLiturgicalDay(key, repository.getCelebration(key), repository.getSourceUrl(key))
}
export function getMonth(repository: LiturgicalRepository, key: string) {
  const date = parseDate(key)
  const year = date.getUTCFullYear(), month = date.getUTCMonth() + 1
  const count = civilDate(year, month + 1, 0).getUTCDate()
  return {
    offset: (civilDate(year, month, 1).getUTCDay() + 6) % 7,
    days: Array.from({ length: count }, (_, i) => getDay(repository, dateKey(civilDate(year, month, i + 1)))),
  }
}
export function shiftMonth(key: string, delta: number): string {
  const date = parseDate(key)
  const target = civilDate(date.getUTCFullYear(), date.getUTCMonth() + 1 + delta, 1)
  return target.getUTCFullYear() >= MIN_YEAR && target.getUTCFullYear() <= MAX_YEAR ? dateKey(target) : key
}
