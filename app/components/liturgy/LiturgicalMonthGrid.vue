<script setup lang="ts">
import type { LiturgicalDayView } from '~/presenters/liturgy/presentLiturgy'
defineProps<{ month: { title: string; offset: number; days: LiturgicalDayView[] }; selected: string; today: string; canPrev: boolean; canNext: boolean }>()
defineEmits<{ select: [date: string]; previous: []; next: []; reset: [] }>()
const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']
</script>

<template>
  <section aria-label="Kalender bulanan" class="rounded-3xl border border-church-200 bg-white p-4 shadow-sm sm:p-7">
    <div class="flex items-center justify-between gap-2">
      <button type="button" :disabled="!canPrev" aria-label="Bulan sebelumnya" class="size-10 shrink-0 rounded-xl border border-church-200 text-xl text-church-800 hover:bg-church-50 disabled:opacity-30" @click="$emit('previous')">‹</button>
      <h2 aria-live="polite" class="text-center text-xl font-bold text-church-900 sm:text-2xl">{{ month.title }}</h2>
      <button type="button" :disabled="!canNext" aria-label="Bulan berikutnya" class="size-10 shrink-0 rounded-xl border border-church-200 text-xl text-church-800 hover:bg-church-50 disabled:opacity-30" @click="$emit('next')">›</button>
    </div>
    <div class="mt-6 grid grid-cols-7 gap-1 text-center sm:gap-2">
      <span v-for="weekday in weekdays" :key="weekday" class="py-2 text-xs font-semibold text-stone-500">{{ weekday }}</span>
      <span v-for="i in month.offset" :key="'blank-' + i" aria-hidden="true" />
      <button
        v-for="day in month.days" :key="day.date" type="button"
        :aria-label="day.dateLabel + ', ' + day.title + ', ' + day.color.label"
        :aria-pressed="selected === day.date" :aria-current="today === day.date ? 'date' : undefined"
        :class="selected === day.date ? 'border-church-700 bg-church-900 text-white' : 'border-church-100 bg-church-50 text-stone-900 hover:border-church-700'"
        class="flex min-h-14 min-w-0 flex-col items-center justify-center gap-1 rounded-lg border p-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-church-700 sm:min-h-20"
        @click="$emit('select', day.date)"
      >
        <span :class="today === day.date ? 'underline underline-offset-4' : ''">{{ Number(day.date.slice(8)) }}</span>
        <span :class="day.color.dot" class="size-2.5 rounded-full" />
        <span v-if="day.celebration" class="hidden max-w-full truncate text-[10px] font-normal sm:block">{{ day.title }}</span>
      </button>
    </div>
    <div class="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-church-100 pt-4">
      <p class="text-xs text-stone-500">Pilih tanggal untuk melihat detail.</p>
      <button type="button" class="rounded-lg bg-church-50 px-3 py-2 text-sm font-semibold text-church-800 hover:bg-church-100" @click="$emit('reset')">Hari ini</button>
    </div>
  </section>
</template>
