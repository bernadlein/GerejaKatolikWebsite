import {
  getCommunityBySlug,
} from '~/application/community/getCommunityBySlug'

import {
  publicCommunityRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentCommunity,
} from '~/presenters/community/presentCommunity'

export function useCommunityDetail(
  slug: string,
) {
  const {
    data,
    status,
    error,
  } = useAsyncData(
    `community-${slug}`,

    () =>
      getCommunityBySlug(
        publicCommunityRepository,
        slug,
      ),
  )

  const community =
    computed(
      () =>
        data.value
          ? presentCommunity(
              data.value,
            )
          : null,
    )

  return {
    community,

    status,

    error,
  }
}
