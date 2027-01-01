<script setup lang="ts">
import {localPreviewEnabled,setLocalPreview} from '~/infrastructure/cms/previewMode'
const route=useRoute()
const preview=ref(false)
onMounted(async()=>{preview.value=localPreviewEnabled();if(preview.value)await refreshNuxtData()})
useSeoMeta({robots:()=>route.query.preview==='local'?'noindex,nofollow':undefined})
async function exitPreview(){
  setLocalPreview(false);preview.value=false
  const query={...route.query};delete query.preview
  await navigateTo({path:'/',query},{replace:true});await refreshNuxtData()
}
</script>
<template>
  <div class="min-h-screen bg-church-50">
    <div v-if="preview" class="flex flex-wrap items-center justify-between gap-3 bg-amber-100 px-4 py-3 text-sm text-amber-950"><span class="font-semibold">Pratinjau lokal · Hanya terlihat di browser ini</span><div class="flex flex-wrap gap-4"><NuxtLink to="/admin" class="font-semibold underline">Kembali ke admin</NuxtLink><button class="font-semibold underline" @click="exitPreview">Tutup pratinjau</button></div></div>
    <SiteHeader />
    <main>
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
