import {
  getSacramentServices,
} from '~/application/sacrament/getSacramentServices'

import {
  publicSacramentRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentSacrament,
} from '~/presenters/sacrament/presentSacrament'

export function useSacraments() {
  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    'sacrament-services',

    () =>
      getSacramentServices(
        publicSacramentRepository,
      ),
  )

  const sacraments =
    computed(
      () =>
        (data.value ?? [])
          .map(
            presentSacrament,
          ),
    )

  return {
    sacraments,
    status,
    error,
    refresh,
  }
}
