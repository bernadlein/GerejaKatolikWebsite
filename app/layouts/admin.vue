<script setup lang="ts">
import {setLocalPreview} from '~/infrastructure/cms/previewMode'
const {configured,local,profile,ready,error,busy,initialize,login,logout}=useAdminAuth()
const open=ref(false)
const route=useRoute()
watch(()=>route.fullPath,()=>{open.value=false})
onMounted(initialize)
useSeoMeta({robots:'noindex,nofollow'})
async function signOut(){await logout();await navigateTo(local?'/':'/admin')}
async function preview(){setLocalPreview(true);await navigateTo({path:'/',query:{preview:'local'}})}
</script>
<template>
  <div v-if="(configured||local)&&!ready" class="grid min-h-screen place-items-center bg-church-50"><p class="text-sm text-stone-600">{{ local?'Menyiapkan penyimpanan lokal...':'Memeriksa sesi admin...' }}</p></div>
  <div v-else-if="local&&!profile" class="grid min-h-screen place-items-center bg-church-50 p-6"><div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm"><h1 class="text-xl font-bold text-church-900">Penyimpanan lokal belum tersedia</h1><p class="my-4 text-sm text-red-700">{{ error || 'Aktifkan penyimpanan situs di browser.' }}</p><button class="rounded-lg bg-church-900 px-4 py-2 text-white" :disabled="busy" @click="initialize">Coba lagi</button></div></div>
  <AdminLogin v-else-if="!profile" :configured="configured" :busy="busy" :error="error" @submit="login"/>
  <div v-else class="min-h-screen bg-[#f7f7f5] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
    <button v-if="open" type="button" aria-label="Tutup navigasi" class="fixed inset-0 z-30 bg-black/40 lg:hidden" @click="open=false"/>
    <AdminSidebar :open="open" @close="open=false"/>
    <div class="min-w-0">
      <header class="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-7">
        <div class="flex min-w-0 items-center gap-3"><button type="button" aria-label="Buka menu" :aria-expanded="open" class="rounded-lg border border-stone-200 px-3 py-2 lg:hidden" @click="open=true">☰</button><div class="min-w-0"><p class="truncate text-sm font-semibold text-stone-900">{{ local?'Ruang kerja lokal':profile.email||'Petugas Paroki' }}</p><p class="text-xs text-stone-500">{{ local?'St. Yosafat':profile.role==='admin'?'Administrator':'Editor' }}</p></div></div>
        <button type="button" class="shrink-0 rounded-lg border border-stone-200 px-3 py-2 text-sm font-semibold text-church-700" @click="signOut">{{ local?'Tutup':'Keluar' }}</button>
      </header>
      <main class="mx-auto max-w-7xl p-4 sm:p-7 lg:p-8">
        <div v-if="local" class="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-950">
          <div class="min-w-0 flex-1"><p class="text-sm font-semibold">Mode lokal · Tanpa Supabase</p><p class="mt-1 text-xs leading-relaxed">Data hanya tersimpan di browser ini dan bisa hilang jika data situs dihapus. Website publik tidak berubah.</p></div>
          <button class="rounded-lg bg-church-900 px-4 py-2.5 text-sm font-semibold text-white" @click="preview">Pratinjau website</button>
        </div>
        <slot/>
      </main>
    </div>
  </div>
</template>
