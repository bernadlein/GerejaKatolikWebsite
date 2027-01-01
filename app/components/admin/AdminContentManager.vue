<script setup lang="ts">
import type { ContentModule } from '#shared/domain/cms/types'
const props=defineProps<{module:ContentModule}>()
const {local,uploading,config,rows,total,page,search,status,loading,saving,error,notice,editor,selected,payload,published,pendingDelete,canDelete,reload,openNew,openEdit,close,setField,save,deleteSelected,upload,applyFilters,changePage}=useAdminContent(props.module)
function formatDate(value:string){return new Intl.DateTimeFormat('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'}).format(new Date(value))}
</script>
<template>
  <div>
    <div class="mb-6 flex flex-wrap items-center justify-between gap-4"><div><h1 class="text-3xl font-bold text-church-900">{{ config.title }}</h1><p class="mt-1 text-sm text-stone-600">{{ config.description }}</p></div><button v-if="!editor&&(!config.singleton||total===0)" type="button" class="rounded-xl bg-church-900 px-4 py-3 text-sm font-semibold text-white" @click="openNew">+ Tambah data</button></div>
    <p v-if="notice" role="status" class="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{{ notice }}</p>
    <p v-if="error" role="alert" class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{{ error }}</p>
    <section v-if="editor" class="rounded-2xl border border-stone-200 bg-white p-4 sm:p-6">
      <div class="mb-5 flex items-center justify-between gap-3"><h2 class="text-xl font-bold text-church-900">{{ selected?'Edit data':'Tambah data' }}</h2><button type="button" :disabled="saving||uploading>0" class="text-sm font-semibold text-stone-600" @click="close">Batal</button></div>
      <form class="space-y-5" @submit.prevent="save">
        <div class="grid gap-4 md:grid-cols-2">
          <AdminField v-for="field in config.fields" :key="field.name" :class="['group', ['group','repeat','textarea','lines','upload'].includes(field.type||'')?'md:col-span-2':'']" :field="field" :model-value="payload[field.name]" :editing="!!selected" :upload="upload" @update:model-value="setField(field.name,$event)"/>
        </div>
        <div class="space-y-4 border-t border-stone-100 pt-4">
          <label class="flex items-center gap-3 text-sm font-semibold"><input v-model="published" type="checkbox" class="size-4 accent-church-700">{{ local?'Terbitkan di pratinjau lokal':'Publikasikan ke website' }}</label><p class="text-xs text-stone-500">{{ local?'Status terbit hanya berlaku di pratinjau browser ini. Website publik tidak berubah.':'Draf hanya dapat dilihat petugas. Pastikan konten publik disetujui dan tidak mengandung data pribadi.' }}</p>
          <button :disabled="saving||uploading>0" class="rounded-lg bg-church-900 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50">{{ saving?'Menyimpan...':uploading?'Menyiapkan file...':'Simpan perubahan' }}</button>
        </div>
      </form>
    </section>
    <section v-else class="rounded-2xl border border-stone-200 bg-white">
      <form class="flex flex-wrap items-center gap-2 border-b border-stone-100 p-4 sm:p-5" @submit.prevent="applyFilters">
        <input v-model="search" aria-label="Cari judul" class="cms-input w-full min-w-0 sm:!w-auto sm:flex-1" placeholder="Cari judul...">
        <select v-model="status" aria-label="Status publikasi" class="cms-input !w-auto" @change="applyFilters"><option value="all">Semua status</option><option value="published">Terbit</option><option value="draft">Draf</option></select>
        <button type="submit" class="rounded-lg bg-church-100 px-4 py-2.5 text-sm font-semibold text-church-900">Cari</button>
      </form>
      <div v-if="loading" class="p-8 text-center text-sm text-stone-500">Memuat data...</div>
      <div v-else-if="!rows.length" class="p-10 text-center"><h2 class="text-lg font-semibold text-stone-800">Belum ada data</h2><p class="mt-2 text-sm text-stone-500">Tambahkan konten resmi paroki atau ubah filter pencarian.</p><button type="button" class="mt-4 text-sm font-semibold text-church-700" @click="reload">Muat ulang</button></div>
      <div v-else class="divide-y divide-stone-100">
        <article v-for="row in rows" :key="row.key" class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div class="min-w-0"><div class="flex flex-wrap items-center gap-2"><p class="break-words text-sm font-semibold text-stone-900">{{ row.title }}</p><span :class="row.published?'bg-emerald-50 text-emerald-800':'bg-stone-100 text-stone-600'" class="rounded-full px-2.5 py-1 text-xs font-medium">{{ row.published?'Terbit':'Draf' }}</span></div><p class="mt-1 break-all text-xs text-stone-500">{{ row.key }} · {{ formatDate(row.updated_at) }}</p></div>
          <div class="flex shrink-0 gap-2"><button type="button" class="rounded-lg border border-stone-200 px-3 py-2 text-sm font-semibold text-church-800" @click="openEdit(row)">Edit</button><button v-if="canDelete" type="button" class="rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-700" @click="pendingDelete=row">Hapus</button></div>
        </article>
      </div>
      <div class="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 p-4 text-sm text-stone-600"><span>{{ total }} data · Halaman {{ page }} / {{ Math.max(1,Math.ceil(total/25)) }}</span><div class="flex gap-2"><button type="button" :disabled="page<=1||loading" class="rounded-lg border px-3 py-2 disabled:opacity-40" @click="changePage(-1)">Sebelumnya</button><button type="button" :disabled="page*25>=total||loading" class="rounded-lg border px-3 py-2 disabled:opacity-40" @click="changePage(1)">Berikutnya</button></div></div>
    </section>
    <div v-if="pendingDelete" class="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-title" @keydown.esc="pendingDelete=null"><div class="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"><h2 id="delete-title" class="text-xl font-bold text-stone-900">Hapus data?</h2><p class="mt-2 text-sm text-stone-600">{{ pendingDelete.title }} akan dihapus dari CMS dan tidak lagi ditampilkan.</p><p v-if="error" class="mt-3 text-sm text-red-700">{{ error }}</p><div class="mt-6 flex justify-end gap-2"><button type="button" :disabled="saving" class="rounded-lg border border-stone-200 px-4 py-2 text-sm" @click="pendingDelete=null">Batal</button><button type="button" :disabled="saving" class="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50" @click="deleteSelected">{{ saving?'Menghapus...':'Hapus' }}</button></div></div></div>
  </div>
</template>
