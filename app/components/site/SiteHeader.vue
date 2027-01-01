<script setup lang="ts">
import { mainNavigation } from '~/config/navigation'
import { parishConfig } from '~/config/parish'
const route = useRoute()
const menuOpen = ref(false)
watch(() => route.fullPath, () => { menuOpen.value = false })
</script>
<template>
  <header class="sticky top-0 z-50 border-b border-church-200 bg-white/95 backdrop-blur">
    <div class="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 lg:px-8">
      <NuxtLink to="/" class="flex min-w-0 items-center gap-3" aria-label="Kembali ke beranda">
        <img :src="parishConfig.branding.logo" :alt="'Logo ' + parishConfig.name" class="size-11 shrink-0 object-contain">
        <div class="min-w-0">
          <p class="font-display text-lg font-bold leading-tight text-church-900">{{ parishConfig.name }}</p>
          <p class="text-xs text-stone-500">{{ parishConfig.city }}</p>
        </div>
      </NuxtLink>
      <nav aria-label="Navigasi utama" class="hidden items-center gap-3 xl:flex">
        <NuxtLink v-for="item in mainNavigation" :key="item.to" :to="item.to" class="whitespace-nowrap rounded-lg px-2 py-2 text-sm font-medium text-stone-700 hover:bg-church-50 hover:text-church-700" exact-active-class="bg-church-100 font-semibold text-church-900">{{ item.label }}</NuxtLink>
      </nav>
      <button type="button" class="flex shrink-0 items-center gap-2 rounded-lg border border-church-200 px-3 py-2 text-sm font-semibold text-church-900 xl:hidden" :aria-expanded="menuOpen" aria-controls="mobile-navigation" @click="menuOpen = !menuOpen" @keydown.esc="menuOpen = false">
        <span aria-hidden="true" class="text-lg leading-none">{{ menuOpen ? '×' : '☰' }}</span>{{ menuOpen ? 'Tutup' : 'Menu' }}
      </button>
    </div>
    <nav v-if="menuOpen" id="mobile-navigation" aria-label="Navigasi mobile" class="mx-auto grid max-h-[70vh] max-w-7xl grid-cols-2 gap-2 overflow-y-auto border-t border-church-100 px-4 py-4 sm:grid-cols-3 xl:hidden" @keydown.esc="menuOpen = false">
      <NuxtLink v-for="item in mainNavigation" :key="item.to" :to="item.to" class="rounded-lg border border-church-100 px-3 py-3 text-sm font-semibold text-stone-700 hover:bg-church-50" exact-active-class="bg-church-100 text-church-900" @click="menuOpen = false">{{ item.label }}</NuxtLink>
    </nav>
  </header>
</template>
