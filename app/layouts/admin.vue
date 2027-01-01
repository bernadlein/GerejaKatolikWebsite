<script setup lang="ts">
const {configured,profile,ready,error,busy,initialize,login,logout}=useAdminAuth()
const open=ref(false)
const route=useRoute()
watch(()=>route.fullPath,()=>{open.value=false})
onMounted(initialize)
useSeoMeta({robots:'noindex,nofollow'})
async function signOut(){await logout();await navigateTo('/admin')}
</script>
<template>
  <div v-if="configured&&!ready" class="grid min-h-screen place-items-center bg-church-50"><p class="text-sm text-stone-600">Memeriksa sesi admin...</p></div>
  <AdminLogin v-else-if="!profile" :configured="configured" :busy="busy" :error="error" @submit="login"/>
  <div v-else class="min-h-screen bg-[#f7f7f5] lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
    <button v-if="open" type="button" aria-label="Tutup navigasi" class="fixed inset-0 z-30 bg-black/40 lg:hidden" @click="open=false"/>
    <AdminSidebar :open="open" @close="open=false"/>
    <div class="min-w-0">
      <header class="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-4 py-4 backdrop-blur sm:px-7">
        <div class="flex min-w-0 items-center gap-3"><button type="button" aria-label="Buka menu" class="rounded-lg border border-stone-200 px-3 py-2 lg:hidden" @click="open=true">☰</button><div class="min-w-0"><p class="truncate text-sm font-semibold text-stone-900">{{ profile.email||'Petugas Paroki' }}</p><p class="text-xs capitalize text-stone-500">{{ profile.role==='admin'?'Administrator':'Editor' }}</p></div></div>
        <button type="button" class="shrink-0 rounded-lg border border-stone-200 px-3 py-2 text-sm font-semibold text-church-700" @click="signOut">Keluar</button>
      </header>
      <main class="mx-auto max-w-7xl p-4 sm:p-7 lg:p-8"><slot/></main>
    </div>
  </div>
</template>
