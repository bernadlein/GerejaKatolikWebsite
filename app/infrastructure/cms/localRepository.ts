import {openDB,type DBSchema,type IDBPDatabase} from 'idb'
import {contentModules,type ContentModule,type ContentRecord,type ContentPayload,type ContentPage,type PublicContentResponse,type ModuleStats} from '../../../shared/domain/cms/types'
import {contentTitle,fixedContentKey,validatePayload} from '../../../shared/domain/cms/validation'
import {isLocalMediaReference,LOCAL_MEDIA_PREFIX,validateMediaFile} from '../../../shared/domain/cms/media'

export interface LocalMedia {id:string;name:string;blob:Blob}
interface LocalDatabase extends DBSchema {
  content:{key:[ContentModule,string];value:ContentRecord;indexes:{'by-module':ContentModule}}
  media:{key:string;value:LocalMedia}
  meta:{key:string;value:{key:string;value:unknown}}
}
export type ContentListQuery={page:number;search:string;status:string}
const PAGE_SIZE=25
export const LOCAL_DB_NAME='yosafat-parish-cms-v1'
/** Factory allows test isolation and a future backend swap without changing components. */
export function createLocalRepository(seed:()=>Promise<ContentRecord[]>,name=LOCAL_DB_NAME) {
  let dbPromise:Promise<IDBPDatabase<LocalDatabase>>|undefined
  let initializePromise:Promise<void>|undefined
  const objectUrls=new Map<string,string>()
  function open(){
    return dbPromise??=openDB<LocalDatabase>(name,1,{upgrade(db){
      db.createObjectStore('content',{keyPath:['module','key']}).createIndex('by-module','module')
      db.createObjectStore('media',{keyPath:'id'})
      db.createObjectStore('meta',{keyPath:'key'})
    },blocking(){void dbPromise?.then(db=>db.close());dbPromise=undefined;initializePromise=undefined}})
  }
  async function initialize(){
    if(initializePromise)return initializePromise
    initializePromise=(async()=>{
      const db=await open()
      if(await db.get('meta','seeded'))return
      const records=await seed()
      const tx=db.transaction(['content','meta'],'readwrite')
      // The marker and seed are atomic, including concurrent first-time tabs.
      if(!await tx.objectStore('meta').get('seeded')){
        for(const row of records)await tx.objectStore('content').put(row)
        await tx.objectStore('meta').put({key:'seeded',value:true})
      }
      await tx.done
    })()
    try{await initializePromise}catch(e){initializePromise=undefined;throw e}
  }
  async function database(){await initialize();return open()}
  async function list(module:ContentModule,query:ContentListQuery):Promise<ContentPage>{
    const db=await database()
    const search=query.search.trim().toLocaleLowerCase('id-ID')
    const rows=(await db.getAllFromIndex('content','by-module',module))
      .filter(r=>(!search||r.title.toLocaleLowerCase('id-ID').includes(search)||r.key.toLowerCase().includes(search))&&(query.status==='all'||r.published===(query.status==='published')))
      .sort((a,b)=>b.updated_at.localeCompare(a.updated_at)||a.key.localeCompare(b.key))
    const start=(Math.max(1,query.page)-1)*PAGE_SIZE
    return {items:rows.slice(start,start+PAGE_SIZE),total:rows.length}
  }
  async function stats():Promise<ModuleStats[]>{
    const db=await database()
    const stats=contentModules.map(module=>({module,published:0,drafts:0}))
    for(const row of await db.getAll('content')){
      const stat=stats.find(s=>s.module===row.module)
      if(stat)stat[row.published?'published':'drafts']++
    }
    return stats
  }
  async function save(module:ContentModule,input:ContentPayload,published:boolean,record?:ContentRecord):Promise<ContentRecord>{
    const validation=validatePayload(module,input,'local')
    if(!validation.success)throw new Error(validation.error.issues.map(i=>i.path.join('.')+': '+i.message).join(' · '))
    const payload=validation.data
    const fixed=fixedContentKey(module,payload)
    const key=record?.key??fixed??crypto.randomUUID()
    if(record && (record.module!==module || (fixed&&fixed!==key)))throw new Error('Identitas data tidak boleh diubah.')
    const db=await database()
    const tx=db.transaction(['content','media'],'readwrite')
    const store=tx.objectStore('content')
    const old=await store.get([module,key])
    if((record&&(!old||old.updated_at!==record.updated_at))||(!record&&old)){
      tx.abort();await tx.done.catch(()=>{})
      throw new Error(record?'Data telah berubah. Muat ulang sebelum menyimpan.':'Data dengan identitas ini sudah ada.')
    }
    // Validate references in the same transaction, so missing files cannot be saved.
    for(const ref of collectMediaRefs(payload)){
      if(!await tx.objectStore('media').get(ref.slice(LOCAL_MEDIA_PREFIX.length))){
        tx.abort();await tx.done.catch(()=>{})
        throw new Error('File lokal tidak ditemukan. Unggah ulang file tersebut.')
      }
    }
    const timestamp=new Date(Math.max(Date.now(),old?Date.parse(old.updated_at)+1:0)).toISOString()
    const row:ContentRecord={module,key,title:contentTitle(module,payload),payload,published,updated_at:timestamp}
    await store.put(row)
    await tx.done
    return row
  }
  async function remove(record:ContentRecord){
    const db=await database()
    const tx=db.transaction('content','readwrite')
    const old=await tx.store.get([record.module,record.key])
    if(!old||old.updated_at!==record.updated_at){tx.abort();await tx.done.catch(()=>{});throw new Error('Data telah berubah atau tidak ditemukan.')}
    await tx.store.delete([record.module,record.key]);await tx.done
  }
  async function upload(file:File):Promise<string>{
    validateMediaFile(file)
    const db=await database()
    const id=crypto.randomUUID()
    // Store bytes separately from JSON. No base64 inflation or per-record storage quota.
    await db.put('media',{id,name:file.name,blob:new Blob([file],{type:file.type})})
    return LOCAL_MEDIA_PREFIX+id
  }
  async function getMedia(ref:string):Promise<LocalMedia|undefined>{
    if(!isLocalMediaReference(ref))return
    return (await database()).get('media',ref.slice(LOCAL_MEDIA_PREFIX.length))
  }
  async function resolveMedia(ref:string):Promise<string>{
    if(!isLocalMediaReference(ref))return ref
    const existing=objectUrls.get(ref)
    if(existing)return existing
    const media=await getMedia(ref)
    if(!media)return ''
    const again=objectUrls.get(ref)
    if(again)return again
    const url=URL.createObjectURL(media.blob)
    objectUrls.set(ref,url)
    return url
  }
  async function resolvePayload(payload:ContentPayload):Promise<ContentPayload>{
    async function resolve(value:unknown):Promise<unknown>{
      if(isLocalMediaReference(value))return resolveMedia(value)
      if(Array.isArray(value))return Promise.all(value.map(resolve))
      if(value&&typeof value==='object')return Object.fromEntries(await Promise.all(Object.entries(value).map(async ([k,v])=>[k,await resolve(v)])))
      return value
    }
    return await resolve(payload) as ContentPayload
  }
  async function publicContent(module:ContentModule,query?:Record<string,string>):Promise<PublicContentResponse>{
    const db=await database()
    const rows=(await db.getAllFromIndex('content','by-module',module))
      .filter(row=>row.published&&(!query?.key||row.key===query.key)&&(!query?.month||row.key.startsWith(query.month+'-')))
      .sort((a,b)=>a.key.localeCompare(b.key))
    return {configured:true,items:await Promise.all(rows.map(async row=>({...row,payload:await resolvePayload(row.payload)})))}
  }
  async function close(){const db=await dbPromise;db?.close();dbPromise=undefined;initializePromise=undefined;for(const url of objectUrls.values())URL.revokeObjectURL(url);objectUrls.clear()}
  return {initialize,list,stats,save,remove,upload,getMedia,resolveMedia,publicContent,close}
}
function collectMediaRefs(value:unknown):string[]{
  if(isLocalMediaReference(value))return [value]
  if(Array.isArray(value))return value.flatMap(collectMediaRefs)
  if(value&&typeof value==='object')return Object.values(value).flatMap(collectMediaRefs)
  return []
}
