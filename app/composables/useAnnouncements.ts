import {
  getActiveAnnouncements,
} from '~/application/mass/announcement/getActiveAnnouncements'

import {
  publicAnnouncementRepository,
} from '~/infrastructure/cms/publicRepositories'

export function useAnnouncements(
  limit = 3,
) {
  const {
    data,
    status,
    error,
  } = useAsyncData(
    `announcements-${limit}`,
    () =>
      getActiveAnnouncements(
        publicAnnouncementRepository,
        new Date(),
        limit,
      ),
  )

  return {
    announcements:
      computed(
        () =>
          data.value ?? [],
      ),

    status,
    error,
  }
}
