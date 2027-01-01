import { getDay, getMonth, shiftMonth } from '~/application/liturgy/getLiturgicalCalendar'
import { staticLiturgicalRepository } from '~/infrastructure/liturgy/staticLiturgicalRepository'
import { formatLiturgicalDate, presentLiturgicalDay } from '~/presenters/liturgy/presentLiturgy'
import { todayInTimezone, parseDate, MIN_YEAR, MAX_YEAR } from '#shared/domain/liturgy/date'
import { parishConfig } from '~/config/parish'

export function useLiturgicalCalendar() {
  const today = useState('liturgical-today', () => todayInTimezone(parishConfig.timezone))
  const selected = ref(today.value)
  // Refresh today's date on long-lived tabs; useState ensures SSR hydration matches.
  let timer: ReturnType<typeof setInterval> | undefined
  onMounted(() => {
    timer = setInterval(() => {
      const next = todayInTimezone(parishConfig.timezone)
      if (selected.value === today.value) selected.value = next
      today.value = next
    }, 60000)
  })
  onUnmounted(() => { if (timer) clearInterval(timer) })
  function select(key: string) {
    try {
      const year = parseDate(key).getUTCFullYear()
      if (year >= MIN_YEAR && year <= MAX_YEAR) selected.value = key
    } catch { /* invalid date input is ignored */ }
  }
  const day = computed(() => presentLiturgicalDay(getDay(staticLiturgicalRepository, selected.value)))
  const month = computed(() => {
    const value = getMonth(staticLiturgicalRepository, selected.value)
    return { offset: value.offset, days: value.days.map(presentLiturgicalDay), title: formatLiturgicalDate(selected.value, true) }
  })
  const canPrev = computed(() => shiftMonth(selected.value, -1) !== selected.value)
  const canNext = computed(() => shiftMonth(selected.value, 1) !== selected.value)
  return { today, selected, day, month, canPrev, canNext, select, previous: () => select(shiftMonth(selected.value, -1)), next: () => select(shiftMonth(selected.value, 1)), reset: () => select(today.value) }
}
