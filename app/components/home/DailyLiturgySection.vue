<script setup lang="ts">
const { day, error } = useLiturgicalCalendar()
</script>
<template>
  <section class="mx-auto grid max-w-7xl items-center gap-6 px-5 py-10 sm:py-14 lg:grid-cols-[0.8fr_1fr] lg:px-8">
    <div>
      <p class="text-sm font-semibold text-church-700">Liturgi hari ini</p>
      <h2 class="mt-3 text-3xl font-bold text-church-900 sm:text-4xl">Menapaki hari bersama Sabda Tuhan</h2>
      <p class="mt-3 max-w-md text-sm leading-7 text-stone-600">Kenali masa liturgi, perayaan Gereja, dan bacaan Kitab Suci untuk hari ini.</p>
    </div>
    <div><p v-if="error" class="mb-2 text-xs text-amber-800">Rujukan bacaan CMS belum dapat dimuat.</p><LiturgicalDayCard :day="day" compact /></div>
  </section>
</template>
