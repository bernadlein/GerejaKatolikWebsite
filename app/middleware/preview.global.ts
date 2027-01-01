import {localPreviewEnabled} from '~/infrastructure/cms/previewMode'
export default defineNuxtRouteMiddleware(to=>{
  if(import.meta.client&&!to.path.startsWith('/admin')&&localPreviewEnabled()&&to.query.preview!=='local'){
    return navigateTo({path:to.path,query:{...to.query,preview:'local'},hash:to.hash},{replace:true})
  }
})
