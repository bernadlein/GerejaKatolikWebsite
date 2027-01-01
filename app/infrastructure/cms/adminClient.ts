import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { ContentModule,ContentPage,ContentPayload,ContentRecord,ModuleStats,StaffRole } from '#shared/domain/cms/types'
let client:SupabaseClient|undefined
export function getAdminClient(url:string,key:string) {
  if (!import.meta.client || !url || !key) return null
  return client ??= createClient(url,key,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false,storageKey:'yosafat-cms-auth'}})
}
export interface StaffProfile {id:string;email?:string;role:StaffRole}
export interface AdminApi {
  me():Promise<StaffProfile>
  stats():Promise<ModuleStats[]>
  list(module:ContentModule,query:{page:number;search:string;status:string}):Promise<ContentPage>
  save(module:ContentModule,payload:ContentPayload,published:boolean,record?:ContentRecord):Promise<ContentRecord>
  remove(record:ContentRecord):Promise<unknown>
  upload(file:File):Promise<string>
}
export function createAdminApi(client:SupabaseClient):AdminApi {
  async function headers() {
    const {data:{session},error}=await client.auth.getSession()
    if (error || !session) throw new Error('Sesi berakhir. Silakan masuk kembali.')
    return {Authorization:'Bearer '+session.access_token}
  }
  return {
    async me() {return $fetch<StaffProfile>('/api/admin/me',{headers:await headers()})},
    async stats(){return $fetch<ModuleStats[]>('/api/admin/stats',{headers:await headers()})},
    async list(module:ContentModule,query:{page:number;search:string;status:string}){
      return $fetch<ContentPage>('/api/admin/content/'+module,{query,headers:await headers()})
    },
    async save(module:ContentModule,payload:ContentPayload,published:boolean,record?:ContentRecord){
      return $fetch<ContentRecord>('/api/admin/content/'+module,{method:record?'PATCH':'POST',headers:await headers(),body:{payload,published,key:record?.key,expectedUpdatedAt:record?.updated_at}})
    },
    async remove(record:ContentRecord){
      return $fetch('/api/admin/content/'+record.module,{method:'DELETE',headers:await headers(),body:{key:record.key,expectedUpdatedAt:record.updated_at}})
    },
    async upload(file:File){
      const extensions:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp','application/pdf':'pdf'}
      const extension=extensions[file.type]
      if (!extension || file.size > 10*1024*1024) throw new Error('Gunakan JPG, PNG, WebP, atau PDF maksimal 10 MB.')
      const key=crypto.randomUUID()+'.'+extension
      const {error}=await client.storage.from('parish-media').upload(key,file,{upsert:false,contentType:file.type,cacheControl:'3600'})
      if (error) throw new Error('Unggah gagal. Periksa konfigurasi penyimpanan dan akses akun.')
      return client.storage.from('parish-media').getPublicUrl(key).data.publicUrl
    },
  }
}
export function cmsError(error:unknown):string {
  if (!error || typeof error!=='object') return 'Terjadi kesalahan. Coba lagi.'
  const e=error as {data?:{statusMessage?:string;data?:{issues?:{path:string;message:string}[]}};message?:string;statusCode?:number;status?:number}
  const issues=e.data?.data?.issues
  if (issues?.length) return issues.map(i=>i.path+': '+i.message).join(' · ')
  return e.data?.statusMessage ?? e.message ?? 'Terjadi kesalahan. Coba lagi.'
}
