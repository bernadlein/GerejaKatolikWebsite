import {
  getParishProfile,
} from '~/application/parish/getParishProfile'

import {
  publicParishRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentParishProfile,
} from '~/presenters/parish/presentParishProfile'

export function useParishProfile() {
  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    'parish-profile',
    () =>
      getParishProfile(
        publicParishRepository,
      ),
  )

  const profile =
    computed(() =>
      data.value
        ? presentParishProfile(
            data.value,
          )
        : null,
    )

  return {
    profile,
    status,
    error,
    refresh,
  }
}
