<script setup lang="ts">
import { parishConfig } from '~/config/parish'

useSeoMeta({
  title: 'Jadwal Misa',

  description:
    `Jadwal perayaan Ekaristi di ${parishConfig.churchName}.`,
})

const {
  schedules,
  specialSchedules,
  status,
  error,
} = useWeeklyMassSchedule()

</script>

<template>
  <main class="bg-[#faf9f7]">
    <!-- HERO -->
    <section
      class="relative overflow-hidden bg-church-900"
    >
      <div
        class="absolute -right-32 -top-32 size-[420px] rounded-full border border-white/10"
      />

      <div
        class="absolute right-8 top-8 size-[250px] rounded-full border border-white/10"
      />

      <div
        class="relative mx-auto max-w-7xl px-5 py-16 lg:px-8 lg:py-24"
      >
        <div
          class="flex items-center gap-3"
        >
          <span
            class="h-px w-9 bg-gold-500"
          />

          <p
            class="text-xs font-bold uppercase tracking-[0.25em] text-gold-500"
          >
            Perayaan Ekaristi
          </p>
        </div>

        <h1
          class="mt-5 max-w-3xl font-display text-5xl font-bold tracking-tight text-white sm:text-6xl"
        >
          Jadwal Misa
        </h1>

        <p
          class="mt-5 max-w-2xl text-base leading-8 text-white/60"
        >
          Mari bersama merayakan Ekaristi
          dan bertumbuh dalam persekutuan iman
          di {{ parishConfig.name }}.
        </p>
      </div>
    </section>

    <!-- SCHEDULE -->
    <section
      class="mx-auto max-w-7xl px-5 py-14 lg:px-8 lg:py-20"
    >
      <!-- Loading -->
      <div
        v-if="status === 'pending'"
        class="grid gap-5 md:grid-cols-2"
      >
        <div
          v-for="item in 4"
          :key="item"
          class="h-[280px] animate-pulse rounded-[2rem] bg-stone-200/60"
        />
      </div>

      <!-- Error -->
      <div
        v-else-if="error"
        class="rounded-[2rem] border border-red-200 bg-red-50 p-8"
      >
        <p class="font-semibold text-red-900">
          Jadwal misa belum dapat dimuat.
        </p>

        <p class="mt-2 text-sm text-red-700">
          Silakan coba beberapa saat lagi.
        </p>
      </div>

      <template v-else>
        <!-- Intro -->
        <div
          class="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p
              class="text-xs font-bold uppercase tracking-[0.2em] text-gold-500"
            >
              Jadwal Mingguan
            </p>

            <h2
              class="mt-3 font-display text-3xl font-bold text-church-900"
            >
              Perayaan Misa
            </h2>
          </div>

          <p
            class="max-w-lg text-sm leading-6 text-stone-500"
          >
            Jadwal dapat mengalami perubahan
            pada hari raya atau perayaan liturgi khusus.
          </p>
        </div>

        <div v-if="schedules.length" class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <MassScheduleCard v-for="schedule in schedules" :key="schedule.id" :schedule="schedule"/>
        </div>
        <p v-else class="rounded-xl bg-white p-6 text-sm text-stone-600">Jadwal rutin belum tersedia.</p>
        <section v-if="specialSchedules.length" class="mt-10">
          <h2 class="mb-4 font-display text-3xl font-bold text-church-900">Jadwal Misa khusus</h2>
          <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            <MassScheduleCard v-for="schedule in specialSchedules" :key="schedule.id" :schedule="schedule"/>
          </div>
        </section>

        <!-- Address -->
        <div
          class="mt-10 flex flex-col gap-5 rounded-[2rem] border border-stone-200 bg-white p-7 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <div>
            <p
              class="text-xs font-bold uppercase tracking-[0.18em] text-gold-500"
            >
              Lokasi
            </p>

            <h3
              class="mt-2 font-display text-xl font-bold text-church-900"
            >
              {{ parishConfig.churchName }}
            </h3>

            <p
              class="mt-2 max-w-2xl text-sm leading-6 text-stone-500"
            >
              {{ parishConfig.address }}
            </p>
          </div>

          <NuxtLink
            to="/kontak"
            class="inline-flex shrink-0 items-center justify-center rounded-full bg-church-900 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Lihat Lokasi
          </NuxtLink>
        </div>
      </template>
    </section>
  </main>
</template>
