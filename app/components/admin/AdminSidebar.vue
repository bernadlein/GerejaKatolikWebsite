<script setup lang="ts">
import { adminModules } from '~/config/admin/modules'
defineProps<{open:boolean}>()
defineEmits<{close:[]}>()
</script>
<template>
  <aside :class="open?'block':'hidden'" class="fixed inset-y-0 left-0 z-40 w-64 max-w-[85vw] overflow-y-auto border-r border-stone-200 bg-white lg:sticky lg:top-0 lg:block lg:h-screen">
    <div class="flex items-center gap-3 border-b border-stone-100 px-5 py-5"><img src="/images/logo-paroki.png" alt="" class="size-10 object-contain"><div><p class="font-bold text-church-900">St. Yosafat</p><p class="text-xs text-stone-500">Admin Paroki</p></div><button type="button" aria-label="Tutup menu" class="ml-auto rounded-lg p-2 text-stone-600 lg:hidden" @click="$emit('close')">✕</button></div>
    <nav aria-label="Menu admin" class="space-y-1 px-3 py-4">
      <NuxtLink to="/admin" exact-active-class="bg-church-100 text-church-900 font-semibold" class="block rounded-lg px-4 py-3 text-sm text-stone-700 hover:bg-church-50" @click="$emit('close')">Ringkasan</NuxtLink>
      <div class="px-4 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-stone-400">Kelola konten</div>
      <NuxtLink v-for="module in adminModules" :key="module.key" :to="'/admin/'+module.key" exact-active-class="bg-church-100 text-church-900 font-semibold" class="block rounded-lg px-4 py-3 text-sm text-stone-700 hover:bg-church-50" @click="$emit('close')">{{ module.title }}</NuxtLink>
    </nav>
    <div class="px-5 py-5"><NuxtLink to="/" class="text-sm font-semibold text-church-700">↗ Lihat website</NuxtLink></div>
  </aside>
</template>
