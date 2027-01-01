import type { ContentModule,ContentPayload,ContentRecord } from '#shared/domain/cms/types'
import {cmsError} from '~/infrastructure/cms/adminClient'
import {validatePayload} from '#shared/domain/cms/validation'
import {findAdminModule} from '~/config/admin/modules'
import {createForm} from '~/application/cms/formModel'
export function useAdminContent(module:ContentModule){
 const {api,profile,local}=useAdminAuth()
 const config=findAdminModule(module)!
 const rows=ref<ContentRecord[]>([])
 const total=ref(0);const page=ref(1);const search=ref('');const status=ref('all')
 const uploading=ref(0);const loading=ref(false);const saving=ref(false);const error=ref('');const notice=ref('')
 const editor=ref(false);const selected=ref<ContentRecord|null>(null);const payload=ref<ContentPayload>({});const published=ref(false)
 const pendingDelete=ref<ContentRecord|null>(null)
 let request=0
 async function reload(){
  if(!api)return
  const current=++request;loading.value=true;error.value=''
  try{const result=await api.list(module,{page:page.value,search:search.value,status:status.value});if(current!==request)return;rows.value=result.items;total.value=result.total}
  catch(e){if(current===request)error.value=cmsError(e)}
  finally{if(current===request)loading.value=false}
 }
 function openNew(){selected.value=null;payload.value=createForm(config.fields);published.value=false;error.value='';notice.value='';editor.value=true}
 function openEdit(row:ContentRecord){selected.value=row;payload.value=createForm(config.fields,row.payload);published.value=row.published;error.value='';notice.value='';editor.value=true}
 function close(){editor.value=false;error.value=''}
 function setField(name:string,value:unknown){payload.value={...payload.value,[name]:value}}
 async function save(){
  if(!api || saving.value || uploading.value)return
  const result=validatePayload(module,payload.value,local?'local':'remote')
  if(!result.success){error.value=result.error.issues.map(i=>i.path.join('.')+': '+i.message).join(' · ');return}
  saving.value=true;error.value=''
  try{await api.save(module,result.data,published.value,selected.value??undefined);editor.value=false;notice.value=local?'Data berhasil disimpan di browser.':'Data berhasil disimpan.';page.value=1;await reload()}
  catch(e){error.value=cmsError(e)}
  finally{saving.value=false}
 }
 async function deleteSelected(){
  if(!api || !pendingDelete.value||saving.value)return
  saving.value=true;error.value=''
  try{await api.remove(pendingDelete.value);pendingDelete.value=null;notice.value='Data berhasil dihapus.';page.value=1;await reload()}
  catch(e){error.value=cmsError(e)}
  finally{saving.value=false}
 }
 async function upload(file:File){if(!api)throw new Error('Sesi belum tersedia.');uploading.value++;try{return await api.upload(file)}finally{uploading.value--}}
 function applyFilters(){page.value=1;return reload()}
 function changePage(delta:number){const next=page.value+delta;if(next>=1&&next<=Math.max(1,Math.ceil(total.value/25))){page.value=next;return reload()}}
 onMounted(reload)
 return {local,uploading,config,rows,total,page,search,status,loading,saving,error,notice,editor,selected,payload,published,pendingDelete,canDelete:computed(()=>profile.value?.role==='admin'),reload,openNew,openEdit,close,setField,save,deleteSelected,upload,applyFilters,changePage}
}
