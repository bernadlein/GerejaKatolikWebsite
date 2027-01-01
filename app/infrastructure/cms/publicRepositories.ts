import type { ContentModule, PublicContentResponse, GalleryPhoto } from '#shared/domain/cms/types'
import type { MassRepository } from '#shared/domain/mass/MassRepository'
import type { AnnouncementRepository } from '#shared/domain/mass/announcement/AnnouncementRepository'
import type { BulletinRepository } from '#shared/domain/bulletin/BulletinRepository'
import type { EventRepository } from '#shared/domain/event/EventRepository'
import type { CommunityRepository } from '#shared/domain/community/CommunityRepository'
import type { SacramentRepository } from '#shared/domain/sacrament/SacramentRepository'
import type { ParishRepository } from '#shared/domain/parish/ParishRepository'
import type { LiturgicalRepository } from '#shared/domain/liturgy/types'
import { principalCelebrations } from '#shared/domain/liturgy/calendar'
import { staticMassRepository } from '~/infrastructure/mass/staticMassRepository'
import { staticAnnouncementRepository } from '~/infrastructure/mass/announcement/staticAnnouncementRepository'
import { staticBulletinRepository } from '~/infrastructure/bulletin/staticBulletinRepository'
import { staticEventRepository } from '~/infrastructure/event/staticEventRepository'
import { staticCommunityRepository } from '~/infrastructure/community/staticCommunityRepository'
import { staticSacramentRepository } from '~/infrastructure/sacrament/staticSacramentRepository'
import { staticParishRepository } from '~/infrastructure/parish/staticParishRepository'
import { staticLiturgicalRepository } from '~/infrastructure/liturgy/staticLiturgicalRepository'

export async function getPublicContent(module:ContentModule,query?:Record<string,string>):Promise<PublicContentResponse> {
  if (import.meta.client) {
    const {localPreviewEnabled} = await import('./previewMode')
    if (localPreviewEnabled()) {
      const {getLocalRepository} = await import('./localClient')
      return getLocalRepository().publicContent(module,query)
    }
  }
  return $fetch<PublicContentResponse>('/api/content/' + module,{query})
}
async function list<T>(module:ContentModule,fallback:()=>Promise<T[]>):Promise<T[]> {
  const result = await getPublicContent(module)
  if (!result.configured) return fallback()
  return result.items.map(row=>({...row.payload,id:row.key,published:true})) as T[]
}
async function byKey<T>(module:ContentModule,key:string,fallback:()=>Promise<T|null>):Promise<T|null>{
  const result=await getPublicContent(module,{key})
  if (!result.configured) return fallback()
  const row=result.items[0]
  return row ? {...row.payload,id:row.key,published:true} as T : null
}
export const publicMassRepository:MassRepository={ getWeeklySchedule:()=>list('mass',staticMassRepository.getWeeklySchedule) }
export const publicAnnouncementRepository:AnnouncementRepository={ getAll:()=>list('announcements',staticAnnouncementRepository.getAll) }
export const publicBulletinRepository:BulletinRepository={ getAll:()=>list('bulletins',staticBulletinRepository.getAll) }
export const publicEventRepository:EventRepository={getAll:()=>list('events',staticEventRepository.getAll),getBySlug:slug=>byKey('events',slug,()=>staticEventRepository.getBySlug(slug))}
export const publicCommunityRepository:CommunityRepository={getAll:()=>list('communities',staticCommunityRepository.getAll),getBySlug:slug=>byKey('communities',slug,()=>staticCommunityRepository.getBySlug(slug))}
export const publicSacramentRepository:SacramentRepository={getAll:()=>list('sacraments',staticSacramentRepository.getAll),getBySlug:slug=>byKey('sacraments',slug,()=>staticSacramentRepository.getBySlug(slug))}
export const publicParishRepository:ParishRepository={getProfile:()=>byKey('profile','parish',staticParishRepository.getProfile)}
export const publicGalleryRepository={getAll:()=>list<GalleryPhoto>('gallery',async()=>[])}
export function liturgicalRepositoryForMonth(result:PublicContentResponse|undefined):LiturgicalRepository {
  if (!result?.configured) return staticLiturgicalRepository
  const entries = new Map(result.items.map(row=>[row.key,row.payload]))
  const principalCache = new Map<number,ReturnType<typeof principalCelebrations>>()
  return {
    getCelebration(date) {
      const entry=entries.get(date)
      if (entry) return entry as unknown as ReturnType<LiturgicalRepository['getCelebration']>
      const year=Number(date.slice(0,4))
      if (!principalCache.has(year)) principalCache.set(year,principalCelebrations(year))
      return principalCache.get(year)?.[date]
    },
    getSourceUrl(date) {return String(entries.get(date)?.sourceUrl ?? staticLiturgicalRepository.getSourceUrl(date))},
  }
}
