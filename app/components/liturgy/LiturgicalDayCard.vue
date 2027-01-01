<script setup lang="ts">
import type { LiturgicalDayView } from '~/presenters/liturgy/presentLiturgy'
defineProps<{ day: LiturgicalDayView; compact?: boolean }>()
</script>

<template>
  <article class="overflow-hidden rounded-3xl border border-church-200 bg-white shadow-sm">
    <div :class="day.color.surface" class="flex flex-wrap items-center justify-between gap-2 px-5 py-3 text-xs font-semibold sm:px-7">
      <span class="flex items-center gap-2"><span :class="day.color.dot" class="size-3 rounded-full" />{{ day.colorCaption }}: {{ day.color.label }}</span>
      <span>{{ day.seasonLabel }}</span>
    </div>
    <div class="p-5 sm:p-7">
      <p class="text-sm text-stone-500">{{ day.dateLabel }}</p>
      <h2 class="mt-2 text-2xl font-bold leading-tight text-church-900">{{ day.title }}</h2>
      <p class="mt-3 text-sm text-stone-600">Tahun Minggu {{ day.sundayCycle }} · Tahun Harian {{ day.weekdayCycle }}</p>
      <div class="mt-5 border-t border-church-100 pt-5">
        <h3 class="text-lg font-bold text-church-900">Bacaan liturgi</h3>
        <p v-if="day.readings.length" class="mt-1 text-xs leading-relaxed text-stone-500">Rujukan Misa hari ini (bukan teks lengkap atau bacaan vigili).</p>
        <dl v-if="day.readings.length" class="mt-3 divide-y divide-church-100">
          <div v-for="reading in day.readings" :key="reading.kind" class="flex flex-col gap-1 py-2 text-sm sm:flex-row sm:justify-between">
            <dt class="text-stone-600">{{ reading.kind }}</dt>
            <dd class="font-semibold text-church-900">{{ reading.reference }}</dd>
          </div>
        </dl>
        <p v-else class="mt-2 text-sm leading-relaxed text-stone-600">Bacaan untuk tanggal ini belum tersimpan. Buka kalender rujukan untuk melihat perayaan, warna, dan bacaan harian.</p>
        <NuxtLink :to="day.sourceUrl" external target="_blank" rel="noopener noreferrer" class="mt-4 inline-flex rounded-xl border border-church-200 px-4 py-2.5 text-sm font-semibold text-church-800 hover:bg-church-50">Buka rujukan bacaan ↗</NuxtLink>
      </div>
      <section v-if="day.celebration?.reflection" class="mt-5 border-t border-church-100 pt-5">
        <h3 class="text-lg font-bold text-church-900">Renungan</h3>
        <p class="mt-2 whitespace-pre-line text-sm leading-7 text-stone-700">{{ day.celebration.reflection }}</p>
      </section>
      <NuxtLink v-if="compact" to="/liturgi" class="mt-4 block text-sm font-semibold text-church-700 hover:underline">Lihat kalender lengkap →</NuxtLink>
    </div>
  </article>
</template>
