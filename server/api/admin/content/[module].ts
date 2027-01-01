import { z } from 'zod'
import { isContentModule } from '#shared/domain/cms/types'
import { createCmsRepository } from '../../../infrastructure/cmsRepository'
import { mutateContent } from '../../../application/cms/mutateContent'
export default defineEventHandler(async event => {
  const {client,role} = await requireStaff(event)
  const module = getRouterParam(event,'module')
  if (!isContentModule(module)) throw createError({statusCode:404,statusMessage:'Modul tidak ditemukan'})
  const repo = createCmsRepository(client)
  const method = getMethod(event)
  if (method === 'GET') {
    const query = getQuery(event)
    const p = z.coerce.number().int().min(1).max(100000).safeParse(query.page ?? 1)
    if (!p.success) throw createError({statusCode:400,statusMessage:'Halaman tidak valid'})
    return repo.list(module,{page:p.data,search:typeof query.search === 'string' ? query.search.slice(0,100) : undefined,published:query.status === 'published' ? true : query.status === 'draft' ? false : undefined})
  }
  if (method === 'POST' || method === 'PATCH') {
    const body = await readBody(event)
    if (JSON.stringify(body ?? {}).length > 150000) throw createError({statusCode:413,statusMessage:'Data terlalu besar'})
    return mutateContent(repo,module,body,method === 'PATCH')
  }
  if (method === 'DELETE') {
    if (role !== 'admin') throw createError({statusCode:403,statusMessage:'Hanya administrator dapat menghapus data'})
    const result = z.object({key:z.string().min(1).max(120),expectedUpdatedAt:z.string().min(1)}).safeParse(await readBody(event))
    if (!result.success) throw createError({statusCode:400,statusMessage:'Permintaan tidak valid'})
    await repo.remove(module,result.data.key,result.data.expectedUpdatedAt)
    return {success:true}
  }
  throw createError({statusCode:405,statusMessage:'Metode tidak didukung'})
})
