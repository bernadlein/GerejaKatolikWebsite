import {staticMassRepository} from '../mass/staticMassRepository'
import {staticAnnouncementRepository} from '../mass/announcement/staticAnnouncementRepository'
import {staticSacramentRepository} from '../sacrament/staticSacramentRepository'
import {staticParishRepository} from '../parish/staticParishRepository'
import {staticLiturgicalRepository} from '../liturgy/staticLiturgicalRepository'
import {validatePayload,fixedContentKey,contentTitle} from '#shared/domain/cms/validation'
import type {ContentModule,ContentRecord} from '#shared/domain/cms/types'

/** Seed exactly the existing website data, never imaginary parish content. */
export async function getInitialContent():Promise<ContentRecord[]> {
  const records:ContentRecord[] = []
  const now = new Date().toISOString()
  function add(module:ContentModule,key:string,raw:unknown) {
    const parsed=validatePayload(module,raw)
    if (!parsed.success) throw new Error('Data awal tidak valid: '+module+'/'+key)
    const payload=parsed.data
    records.push({module,key:fixedContentKey(module,payload)??key,title:contentTitle(module,payload),payload,published:true,updated_at:now})
  }
  for(const item of await staticMassRepository.getWeeklySchedule())add('mass',item.id,item)
  for(const item of await staticAnnouncementRepository.getAll())add('announcements',item.id,item)
  for(const item of await staticSacramentRepository.getAll())add('sacraments',item.slug,item)
  add('profile','parish',await staticParishRepository.getProfile())
  const dates=[...Array.from({length:10},(_,i)=>'2027-01-'+String(i+1).padStart(2,'0')),'2027-02-07','2027-02-10','2027-03-28','2027-05-06','2027-05-16']
  for(const date of dates) {
    const item=staticLiturgicalRepository.getCelebration(date)
    if(item?.readings?.length)add('liturgy',date,{...item,date,sourceUrl:staticLiturgicalRepository.getSourceUrl(date)})
  }
  return records
}
