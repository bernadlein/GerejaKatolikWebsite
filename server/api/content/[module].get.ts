import { isContentModule, type PublicContentResponse, type ContentRecord } from '#shared/domain/cms/types'
import { validatePayload } from '#shared/domain/cms/validation'
import { createCmsRepository } from '../../infrastructure/cmsRepository'
export default defineEventHandler(async (event):Promise<PublicContentResponse> => {
  const module = getRouterParam(event,'module')
  if (!isContentModule(module)) throw createError({statusCode:404,statusMessage:'Modul tidak ditemukan'})
  const client = cmsClient(event)
  if (!client) return {configured:false,items:[]}
  const query = getQuery(event)
  const month = typeof query.month === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(query.month) ? query.month : undefined
  const key = typeof query.key === 'string' && query.key.length <= 120 ? query.key : undefined
  if (module === 'liturgy' && !month && !key) throw createError({statusCode:400,statusMessage:'Pilih tanggal atau bulan'})
  const repo = createCmsRepository(client)
  // No user token is used on public endpoints. Drafts are excluded by query and RLS.
  const items: ContentRecord[] = []
  let page=1
  while (true) {
    const response = await repo.list(module,{publicOnly:true,page,month,key})
    for (const item of response.items) {
      const parsed = validatePayload(module,item.payload)
      if (parsed.success) items.push({...item,payload:parsed.data})
      else console.error('[CMS] Invalid published entry:',module,item.key)
    }
    if (page*200 >= response.total || response.items.length === 0) break
    page++
  }
  setResponseHeader(event,'Cache-Control','public, max-age=0, s-maxage=30, stale-while-revalidate=60')
  return {configured:true,items}
})
