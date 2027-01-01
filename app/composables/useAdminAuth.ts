import { createAdminApi,getAdminClient,cmsError,type StaffProfile } from '~/infrastructure/cms/adminClient'
export function useAdminAuth(){
  const config=useRuntimeConfig().public
  const configured=Boolean(config.supabaseUrl && config.supabaseKey)
  const client=getAdminClient(config.supabaseUrl,config.supabaseKey)
  const profile=useState<StaffProfile|null>('cms-profile',()=>null)
  const ready=useState('cms-ready',()=>false)
  const error=useState('cms-auth-error',()=> '')
  const busy=useState('cms-auth-busy',()=>false)
  const api=client?createAdminApi(client):null
  async function initialize(){
    if (ready.value || !client || !api) {ready.value=true;return}
    try {
      const {data:{session}}=await client.auth.getSession()
      if(session) profile.value=await api.me()
    } catch(e){profile.value=null;error.value=cmsError(e)}
    finally{ready.value=true}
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
    try{await client?.auth.signOut()}finally{profile.value=null;error.value='';ready.value=true}
  }
  return {configured,profile,ready,error,busy,api,initialize,login,logout}
}
