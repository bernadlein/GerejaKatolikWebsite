import {
  getPublishedCommunities,
} from '~/application/community/getPublishedCommunities'

import {
  publicCommunityRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentCommunity,
} from '~/presenters/community/presentCommunity'

export function useCommunities() {
  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    'parish-communities',

    () =>
      getPublishedCommunities(
        publicCommunityRepository,
      ),
  )

  const communities =
    computed(
      () =>
        (data.value ?? [])
          .map(
            presentCommunity,
          ),
    )

  return {
    communities,

    status,

    error,

    refresh,
  }
}
