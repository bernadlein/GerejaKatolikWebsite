import {
  parishConfig,
} from '~/config/parish'

import {
  getUpcomingEvents,
} from '~/application/event/getUpcomingEvents'

import {
  publicEventRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentEvent,
} from '~/presenters/event/presentEvent'

export function useUpcomingEvents(
  limit = 3,
) {
  const now =
    ref(
      new Date(),
    )

  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    `upcoming-events-${limit}`,

    () =>
      getUpcomingEvents(
        publicEventRepository,
        new Date(),
        limit,
      ),
  )

  const events =
    computed(() =>
      (data.value ?? [])
        .map(
          event =>
            presentEvent(
              event,
              now.value,
              parishConfig.timezone,
            ),
        ),
    )

  return {
    events,

    status,

    error,

    refresh,
  }
}
