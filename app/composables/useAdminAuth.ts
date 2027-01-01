import { createAdminApi,getAdminClient,cmsError,type StaffProfile } from '~/infrastructure/cms/adminClient'
import {getLocalAdminApi} from '~/infrastructure/cms/localClient'
import {setLocalPreview} from '~/infrastructure/cms/previewMode'
export function useAdminAuth(){
  const config=useRuntimeConfig().public
  const configured=Boolean(config.supabaseUrl && config.supabaseKey)
  const local=!config.supabaseUrl&&!config.supabaseKey
  const client=getAdminClient(config.supabaseUrl,config.supabaseKey)
  const profile=useState<StaffProfile|null>('cms-profile',()=>null)
  const ready=useState('cms-ready',()=>false)
  const error=useState('cms-auth-error',()=> '')
  const busy=useState('cms-auth-busy',()=>false)
  const api=import.meta.client&&local?getLocalAdminApi():client?createAdminApi(client):null
  async function initialize(){
    if(busy.value||(ready.value&&profile.value))return
    busy.value=true;error.value=''
    try {
      if(local&&api){profile.value=await api.me();return}
      if(!client||!api)return
      const {data:{session}}=await client.auth.getSession()
      if(session) profile.value=await api.me()
    } catch(e){profile.value=null;error.value=cmsError(e)}
    finally{ready.value=true;busy.value=false}
  }
  async function login(email:string,password:string){
    if(!client || !api) return false
    busy.value=true;error.value=''
    try {
      const {error:authError}=await client.auth.signInWithPassword({email:email.trim(),password})
      if(authError) throw new Error('Email atau kata sandi tidak valid.')
      profile.value=await api.me()
      return true
    } catch(e){
      profile.value=null;error.value=cmsError(e)
      await client.auth.signOut().catch(()=>{})
      return false
    } finally{busy.value=false;ready.value=true}
  }
  async function logout(){
    try{await client?.auth.signOut()}finally{if(local)setLocalPreview(false);profile.value=null;error.value='';ready.value=!local}
  }
  return {configured,local,profile,ready,error,busy,api,initialize,login,logout}
}
