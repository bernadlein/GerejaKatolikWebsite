<script setup lang="ts">
import { colorStyles } from '~/presenters/liturgy/presentLiturgy'
import { MIN_YEAR, MAX_YEAR } from '#shared/domain/liturgy/date'
const { error, status, today, selected, day, month, canPrev, canNext, select, previous, next, reset } = useLiturgicalCalendar()
definePageMeta({ alias: ['/bacaan-harian', '/kalender-liturgi'] })
useSeoMeta({ title: 'Kalender Liturgi & Bacaan Harian', description: 'Kalender liturgi Katolik, masa liturgi, warna perayaan dan rujukan bacaan harian Paroki St. Yosafat Surabaya.' })
</script>
<template>
  <div>
    <section class="bg-church-900 text-white">
      <div class="mx-auto max-w-7xl px-5 py-12 sm:py-16 lg:px-8">
        <p class="text-sm font-semibold text-gold-500">Hidup menggereja</p>
        <h1 class="mt-3 text-4xl font-bold tracking-tight sm:text-5xl">Kalender liturgi & bacaan harian</h1>
        <p class="mt-4 max-w-2xl text-base leading-7 text-white/80">Ikuti perjalanan iman sepanjang tahun liturgi dan temukan bacaan untuk setiap tanggal.</p>
      </div>
    </section>
    <section class="mx-auto max-w-7xl px-4 py-8 sm:px-5 lg:px-8 lg:py-12">
      <div class="mb-5 flex flex-wrap items-center gap-3">
        <label for="liturgical-date" class="text-sm font-semibold text-stone-700">Pilih tanggal</label>
        <input id="liturgical-date" type="date" :value="selected" :min="MIN_YEAR + '-01-01'" :max="MAX_YEAR + '-12-31'" class="rounded-xl border border-church-200 bg-white px-4 py-2.5 text-sm" @change="select(($event.target as HTMLInputElement).value)">
      </div>
      <p v-if="error" class="mb-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">Rujukan CMS belum dapat dimuat. Kalender dasar masih tersedia.</p>
      <p v-else-if="status==='pending'" class="mb-4 text-sm text-stone-500" role="status">Memuat rujukan bacaan...</p>
      <div class="grid items-start gap-5 lg:grid-cols-[1.35fr_1fr]">
        <LiturgicalMonthGrid :month="month" :selected="selected" :today="today" :can-prev="canPrev" :can-next="canNext" @select="select" @previous="previous" @next="next" @reset="reset" />
        <div class="space-y-5">
          <LiturgicalDayCard :day="day" />
          <section class="rounded-2xl border border-church-200 bg-white p-5">
            <h2 class="font-bold text-church-900">Warna liturgi</h2>
            <div class="mt-3 flex flex-wrap gap-x-5 gap-y-3">
              <span v-for="(color, key) in colorStyles" :key="key" class="flex items-center gap-2 text-sm text-stone-600"><span :class="color.dot" class="size-3 rounded-full" />{{ color.label }}</span>
            </div>
          </section>
        </div>
      </div>
      <aside class="mt-6 rounded-2xl border border-church-200 bg-church-100 p-5 text-sm leading-6 text-stone-700">
        <p class="font-semibold text-church-900">Catatan kalender</p>
        <p class="mt-1">Kalender ini menampilkan masa liturgi dan perayaan utama, bukan seluruh peringatan santo-santa atau kalender khusus keuskupan/paroki. Warna pada tanggal biasa adalah warna dasar masa liturgi. Bacaan yang belum tersimpan dapat dibuka melalui kalender rujukan.</p>
        <a href="https://www.keuskupansurabaya.org/media/document/02._TRADISI_LITURGI_-_R1_FIX_2023.pdf" target="_blank" rel="noopener noreferrer" class="mt-2 inline-block font-semibold text-church-800 underline">Rujukan Tradisi Liturgi Keuskupan Surabaya ↗</a>
      </aside>
    </section>
  </div>
</template>
