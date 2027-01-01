<script setup lang="ts">
const {photos,status,error,refresh}=useGallery()
useSeoMeta({title:'Galeri Paroki',description:'Dokumentasi kegiatan dan kehidupan umat Paroki St. Yosafat Surabaya.'})
</script>
<template>
  <div>
    <section class="bg-church-900 text-white"><div class="mx-auto max-w-7xl px-5 py-12 lg:px-8"><h1 class="font-display text-4xl font-bold sm:text-5xl">Galeri Paroki</h1><p class="mt-3 text-white/80">Dokumentasi kehidupan iman, kegiatan, dan pelayanan umat.</p></div></section>
    <section class="mx-auto max-w-7xl px-5 py-10 lg:px-8">
      <p v-if="status==='pending'" class="text-sm text-stone-500">Memuat galeri...</p>
      <div v-else-if="error" class="rounded-xl bg-white p-5 text-sm text-stone-600">Galeri belum dapat dimuat. <button type="button" class="font-semibold text-church-700 underline" @click="refresh()">Coba lagi</button></div>
      <div v-else-if="!photos.length" class="rounded-2xl border border-church-200 bg-white p-8 text-center"><h2 class="text-xl font-bold text-church-900">Belum ada dokumentasi</h2><p class="mt-2 text-sm text-stone-600">Foto akan tersedia setelah dipublikasikan oleh paroki.</p></div>
      <div v-else class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <article v-for="photo in photos" :key="photo.id" class="overflow-hidden rounded-2xl border border-church-200 bg-white">
          <a :href="photo.imageUrl" target="_blank" rel="noopener noreferrer"><img :src="photo.imageUrl" :alt="photo.title" class="aspect-[4/3] w-full object-cover" loading="lazy" referrerpolicy="no-referrer"></a>
          <div class="p-5"><h2 class="text-lg font-bold text-church-900">{{ photo.title }}</h2><p v-if="photo.description" class="mt-2 text-sm leading-6 text-stone-600">{{ photo.description }}</p></div>
        </article>
      </div>
    </section>
  </div>
</template>
