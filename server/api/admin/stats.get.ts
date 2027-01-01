import { contentModules } from '#shared/domain/cms/types'
import { createCmsRepository } from '../../infrastructure/cmsRepository'
export default defineEventHandler(async event => {
  const {client} = await requireStaff(event)
  const repo = createCmsRepository(client)
  return Promise.all(contentModules.map(async module => {
    const [published,drafts] = await Promise.all([repo.count(module,true),repo.count(module,false)])
    return {module,published,drafts}
  }))
})
