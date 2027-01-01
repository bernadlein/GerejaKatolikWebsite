/* Generate deterministic migration SQL from the existing approved static website data. */
import {staticMassRepository} from '../app/infrastructure/mass/staticMassRepository'
import {staticAnnouncementRepository} from '../app/infrastructure/mass/announcement/staticAnnouncementRepository'
import {staticSacramentRepository} from '../app/infrastructure/sacrament/staticSacramentRepository'
import {staticParishRepository} from '../app/infrastructure/parish/staticParishRepository'
import {staticLiturgicalRepository} from '../app/infrastructure/liturgy/staticLiturgicalRepository'
import {validatePayload,fixedContentKey,contentTitle} from '../shared/domain/cms/validation'
import type {ContentModule} from '../shared/domain/cms/types'
const rows:string[]=[]
const quote=(value:string)=>"'"+value.replaceAll("'","''")+"'"
function add(module:ContentModule,key:string,raw:unknown){
 const parsed=validatePayload(module,raw)
 if(!parsed.success)throw new Error(module+'/'+key+': '+parsed.error.message)
 const payload=parsed.data
 rows.push('('+[quote(module),quote(fixedContentKey(module,payload)??key),quote(contentTitle(module,payload)),quote(JSON.stringify(payload))+'::jsonb','true'].join(', ')+')')
}
for(const item of await staticMassRepository.getWeeklySchedule())add('mass',item.id,item)
for(const item of await staticAnnouncementRepository.getAll())add('announcements',item.id,item)
for(const item of await staticSacramentRepository.getAll())add('sacraments',item.slug,item)
add('profile','parish',await staticParishRepository.getProfile())
for(let i=1;i<=10;i++){
 const date='2027-01-'+String(i).padStart(2,'0')
 const item=staticLiturgicalRepository.getCelebration(date)
 if(item?.readings?.length)add('liturgy',date,{...item,date,sourceUrl:staticLiturgicalRepository.getSourceUrl(date)})
}
for(const date of ['2027-02-07','2027-02-10','2027-03-28','2027-05-06','2027-05-16']){
 const item=staticLiturgicalRepository.getCelebration(date)
 if(item?.readings?.length)add('liturgy',date,{...item,date,sourceUrl:staticLiturgicalRepository.getSourceUrl(date)})
}
process.stdout.write('-- Preserve existing website content. Do not overwrite edits.\ninsert into public.parish_content (module,key,title,payload,published) values\n'+rows.join(',\n')+'\non conflict (module,key) do nothing;\n')
