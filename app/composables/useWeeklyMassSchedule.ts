import {todayInTimezone} from '#shared/domain/liturgy/date'
import {parishConfig} from '~/config/parish'
import {
  getWeeklyMassSchedule,
} from '~/application/mass/getWeeklyMassSchedule'

import {
  publicMassRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentWeeklyMassSchedule,
  presentSpecialMassSchedule,
} from '~/presenters/mass/presentWeeklyMassSchedule'

export function useWeeklyMassSchedule() {
  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    'weekly-mass-schedule',
    () =>
      getWeeklyMassSchedule(
        publicMassRepository,
      ),
  )

  const schedules = computed(
    () =>
      presentWeeklyMassSchedule(
        data.value ?? [],
      ),
  )

  const today = useState('mass-schedule-today',()=>todayInTimezone(parishConfig.timezone))
  const specialSchedules = computed(()=>presentSpecialMassSchedule(data.value??[],today.value))
  return {
    specialSchedules,
    schedules,
    status,
    error,
    refresh,
  }
}
