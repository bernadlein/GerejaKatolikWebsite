import {createLocalRepository} from './localRepository'
import {getInitialContent} from './initialContent'
import type {AdminApi,StaffProfile} from './adminClient'
let repository:ReturnType<typeof createLocalRepository>|undefined
export function getLocalRepository(){
  if(!import.meta.client)throw new Error('Penyimpanan lokal hanya tersedia di browser.')
  return repository??=createLocalRepository(getInitialContent)
}
export function getLocalAdminApi():AdminApi{
  const repo=getLocalRepository()
  return {
    async me():Promise<StaffProfile>{await repo.initialize();return {id:'local-workspace',role:'admin'}},
    stats:repo.stats,list:repo.list,save:repo.save,remove:repo.remove,upload:repo.upload,
  }
}
