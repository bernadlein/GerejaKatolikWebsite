<script setup lang="ts">
defineProps<{busy:boolean;error:string;configured:boolean}>()
const emit=defineEmits<{submit:[email:string,password:string]}>()
const email=ref('')
const password=ref('')
</script>
<template>
  <div class="grid min-h-screen bg-church-50 lg:grid-cols-[0.9fr_1fr]">
    <div class="hidden flex-col justify-between bg-church-900 p-16 text-white lg:flex">
      <NuxtLink to="/" class="flex items-center gap-3 text-sm font-semibold"><img src="/images/logo-paroki.png" alt="" class="size-12 rounded-full bg-white p-1">Paroki St. Yosafat</NuxtLink>
      <div><p class="text-gold-500 font-semibold">Sekretariat Paroki</p><h1 class="mt-4 max-w-md text-5xl font-bold leading-tight">Pelayanan yang terhubung.</h1><p class="mt-5 max-w-sm leading-7 text-white/80">Kelola informasi dan pelayanan umat dari satu tempat.</p></div>
      <p class="text-sm text-white/70">Gereja Santo Yosafat Surabaya</p>
    </div>
    <main class="flex items-center justify-center px-5 py-12">
      <section class="w-full max-w-md">
        <NuxtLink to="/" class="mb-8 flex items-center gap-3 text-sm font-semibold text-church-900 lg:hidden"><img src="/images/logo-paroki.png" alt="" class="size-12 object-contain">Paroki St. Yosafat</NuxtLink>
        <h2 class="text-3xl font-bold text-church-900">Masuk ke dashboard</h2><p class="mt-2 text-sm text-stone-600">Khusus petugas dan administrator paroki.</p>
        <div v-if="!configured" role="status" class="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">Supabase belum dikonfigurasi. Hubungi administrator teknis untuk mengaktifkan akses CMS.</div>
        <form v-else class="mt-7 space-y-4" @submit.prevent="emit('submit',email,password)">
          <label class="block text-sm font-semibold text-stone-800">Email<input v-model="email" type="email" required autocomplete="username" class="cms-input mt-2" placeholder="email@domain.id"></label>
          <label class="block text-sm font-semibold text-stone-800">Kata sandi<input v-model="password" type="password" required autocomplete="current-password" class="cms-input mt-2" placeholder="Masukkan kata sandi"></label>
          <p v-if="error" role="alert" class="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{{ error }}</p>
          <button class="w-full rounded-xl bg-church-900 px-4 py-3.5 text-sm font-bold text-white hover:bg-church-700 disabled:opacity-60" :disabled="busy">{{ busy?'Memeriksa akun...':'Masuk' }}</button>
        </form>
        <NuxtLink to="/" class="mt-7 inline-block text-sm font-semibold text-church-700 hover:underline">← Kembali ke website</NuxtLink>
      </section>
    </main>
  </div>
</template>
