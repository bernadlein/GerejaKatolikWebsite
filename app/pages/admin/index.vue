<script setup lang="ts">
import {adminModules} from '~/config/admin/modules'
import type {ModuleStats} from '#shared/domain/cms/types'
import {cmsError} from '~/infrastructure/cms/adminClient'
definePageMeta({layout:'admin'})
useSeoMeta({title:'Dashboard Admin',robots:'noindex,nofollow'})
const {api}=useAdminAuth()
const stats=ref<ModuleStats[]>([])
const loading=ref(true)
const error=ref('')
async function load(){if(!api)return;loading.value=true;error.value='';try{stats.value=await api.stats()}catch(e){error.value=cmsError(e)}finally{loading.value=false}}
onMounted(load)
const totals=computed(()=>stats.value.reduce((a,v)=>({published:a.published+v.published,drafts:a.drafts+v.drafts}),{published:0,drafts:0}))
const count=(key:string)=>stats.value.find(s=>s.module===key)
</script>
<template>
  <div class="space-y-6">
    <div><h1 class="text-3xl font-bold text-church-900">Dashboard Paroki</h1><p class="mt-1 text-sm text-stone-600">Kelola informasi resmi dan layanan umat St. Yosafat.</p></div>
    <p v-if="error" role="alert" class="rounded-xl bg-red-50 p-4 text-sm text-red-800">{{ error }} <button type="button" class="ml-2 underline" @click="load">Coba lagi</button></p>
    <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
      <article class="rounded-2xl border border-stone-200 bg-white p-5"><p class="text-sm font-medium text-stone-500">Konten terbit</p><p class="mt-2 text-3xl font-bold text-church-900">{{ loading||error?'—':totals.published }}</p></article>
      <article class="rounded-2xl border border-stone-200 bg-white p-5"><p class="text-sm font-medium text-stone-500">Draf konten</p><p class="mt-2 text-3xl font-bold text-church-900">{{ loading||error?'—':totals.drafts }}</p></article>
      <article class="col-span-2 rounded-2xl border border-stone-200 bg-white p-5 sm:col-span-1"><p class="text-sm font-medium text-stone-500">Modul aktif</p><p class="mt-2 text-3xl font-bold text-church-900">{{ adminModules.length }}</p></article>
    </div>
    <section><h2 class="mb-4 text-xl font-bold text-church-900">Kelola konten</h2><div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3"><NuxtLink v-for="module in adminModules" :key="module.key" :to="'/admin/'+module.key" class="group rounded-2xl border border-stone-200 bg-white p-5 hover:border-church-700"><div class="flex justify-between gap-2"><p class="font-semibold text-church-900">{{ module.title }}</p><span aria-hidden="true" class="text-church-700 transition group-hover:translate-x-0.5">→</span></div><p class="mt-1 text-sm text-stone-600">{{ module.description }}</p><p v-if="count(module.key)" class="mt-4 text-xs font-medium text-stone-500">{{ count(module.key)?.published }} terbit · {{ count(module.key)?.drafts }} draf</p></NuxtLink></div></section>
  </div>
</template>
