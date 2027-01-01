const KEY='yosafat-local-preview-v1'
export function localPreviewEnabled():boolean{
  if(!import.meta.client)return false
  try{return sessionStorage.getItem(KEY)==='1'}catch{return false}
}
export function setLocalPreview(enabled:boolean){
  if(!import.meta.client)return
  if(enabled)sessionStorage.setItem(KEY,'1')
  else sessionStorage.removeItem(KEY)
}
