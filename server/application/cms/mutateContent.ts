import { contentMutationSchema, fixedContentKey, validatePayload } from '#shared/domain/cms/validation'
import type { ContentModule } from '#shared/domain/cms/types'
import type { createCmsRepository } from '../../infrastructure/cmsRepository'
type Repository = ReturnType<typeof createCmsRepository>
export async function mutateContent(repository: Repository, module:ContentModule, input:unknown, updating:boolean) {
  const parsed = contentMutationSchema.safeParse(input)
  if (!parsed.success) throw createError({statusCode:400,statusMessage:'Permintaan tidak valid'})
  const {key,published,expectedUpdatedAt} = parsed.data
  const result = validatePayload(module,parsed.data.payload)
  if (!result.success) throw createError({statusCode:400,statusMessage:'Periksa kelengkapan formulir',data:{issues:result.error.issues.map(i=>({path:i.path.join('.'),message:i.message}))}})
  const payload = result.data
  const fixedKey = fixedContentKey(module,payload)
  if (updating) {
    if (!key || !expectedUpdatedAt || (fixedKey && fixedKey !== key)) throw createError({statusCode:400,statusMessage:'Identitas data tidak boleh diubah'})
    return repository.update(module,key,payload,published,expectedUpdatedAt)
  }
  return repository.insert(module,fixedKey ?? crypto.randomUUID(),payload,published)
}
