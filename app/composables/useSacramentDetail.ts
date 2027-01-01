import type {
  SacramentSlug,
} from '#shared/domain/sacrament/types'

import {
  getSacramentBySlug,
} from '~/application/sacrament/getSacramentBySlug'

import {
  publicSacramentRepository,
} from '~/infrastructure/cms/publicRepositories'

import {
  presentSacrament,
} from '~/presenters/sacrament/presentSacrament'

export function useSacramentDetail(
  slug: SacramentSlug,
) {
  const {
    data,
    status,
    error,
    refresh,
  } = useAsyncData(
    `sacrament-${slug}`,

    () =>
      getSacramentBySlug(
        publicSacramentRepository,
        slug,
      ),
  )

  const sacrament =
    computed(() =>
      data.value
        ? presentSacrament(
            data.value,
          )
        : null,
    )

  return {
    sacrament,
    status,
    error,
    refresh,
  }
}
