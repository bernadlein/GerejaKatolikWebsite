import type { SupabaseClient } from '@supabase/supabase-js'
import type { ContentModule, ContentRecord, ContentPayload, ContentPage } from '#shared/domain/cms/types'
import { contentTitle } from '#shared/domain/cms/validation'

const fields = 'module,key,title,payload,published,updated_at'
function fail(error: {code?: string; message?: string} | null) {
  if (!error) return
  if (error.code === '23505') throw createError({statusCode:409,statusMessage:'Data dengan identitas ini sudah ada'})
  if (error.code === '42501') throw createError({statusCode:403,statusMessage:'Akses tidak diizinkan'})
  console.error('[CMS] database error', error.code)
  throw createError({statusCode:503,statusMessage:'Data paroki belum dapat diakses'})
}
export function createCmsRepository(client: SupabaseClient) {
  return {
    async list(module: ContentModule, options: {page?: number; search?: string; published?: boolean; month?: string; key?: string; publicOnly?: boolean} = {}): Promise<ContentPage> {
      const page = options.page ?? 1
      const size = options.publicOnly ? 200 : 25
      let query = client.from('parish_content').select(fields, {count:'exact'}).eq('module',module)
      if (options.publicOnly || options.published !== undefined) query = query.eq('published', options.publicOnly ? true : options.published)
      if (options.search) query = query.ilike('title', '%' + options.search.replace(/[%_\\]/g, '\\$&') + '%')
      if (options.key) query = query.eq('key', options.key)
      if (options.month) query = query.gte('key', options.month + '-01').lte('key', options.month + '-31')
      const {data,error,count} = await query.order(options.publicOnly ? 'key' : 'updated_at', {ascending: !!options.publicOnly}).range((page-1)*size,page*size-1)
      fail(error)
      return {items:(data ?? []) as ContentRecord[],total:count ?? 0}
    },
    async insert(module: ContentModule,key: string,payload:ContentPayload,published:boolean):Promise<ContentRecord> {
      const {data,error} = await client.from('parish_content').insert({module,key,title:contentTitle(module,payload),payload,published}).select(fields).single()
      fail(error)
      return data as ContentRecord
    },
    async update(module: ContentModule,key:string,payload:ContentPayload,published:boolean,expected:string):Promise<ContentRecord> {
      const {data,error} = await client.from('parish_content').update({title:contentTitle(module,payload),payload,published}).eq('module',module).eq('key',key).eq('updated_at',expected).select(fields).maybeSingle()
      fail(error)
      if (!data) throw createError({statusCode:409,statusMessage:'Data telah berubah; muat ulang sebelum menyimpan'})
      return data as ContentRecord
    },
    async remove(module:ContentModule,key:string,expected:string) {
      const {data,error} = await client.from('parish_content').delete().eq('module',module).eq('key',key).eq('updated_at',expected).select('key').maybeSingle()
      fail(error)
      if (!data) throw createError({statusCode:409,statusMessage:'Data telah berubah atau tidak ditemukan'})
    },
    async count(module:ContentModule,published:boolean) {
      const {error,count} = await client.from('parish_content').select('key',{count:'exact',head:true}).eq('module',module).eq('published',published)
      fail(error)
      return count ?? 0
    },
  }
}
