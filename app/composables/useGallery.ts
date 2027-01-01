import { publicGalleryRepository } from '~/infrastructure/cms/publicRepositories'
export function useGallery(){
 const {data,status,error,refresh}=useAsyncData('parish-gallery',()=>publicGalleryRepository.getAll())
 const photos=computed(()=>[...(data.value??[])].sort((a,b)=>(b.date??'').localeCompare(a.date??'')))
 return {photos,status,error,refresh}
}
