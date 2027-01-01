<script setup lang="ts">
import type { FieldConfig } from '~/config/admin/modules'
import type { ContentPayload } from '#shared/domain/cms/types'
import {fromLocalDateTime,toLocalDateTime,newRepeatItem} from '~/application/cms/formModel'
const props=defineProps<{field:FieldConfig;modelValue:unknown;editing?:boolean;upload:(file:File)=>Promise<string>}>()
const emit=defineEmits<{ 'update:modelValue':[value:unknown] }>()
import {isLocalMediaReference} from '#shared/domain/cms/media'
import {getLocalRepository} from '~/infrastructure/cms/localClient'
const inputId=useId()
const textValue=computed(()=>typeof props.modelValue==='string'?props.modelValue:'')
const localFile=computed(()=>isLocalMediaReference(textValue.value))
const resolved=ref('')
const filename=ref('')
watch(textValue,async(value,_,onCleanup)=>{
  resolved.value='';filename.value=''
  if(!isLocalMediaReference(value)){resolved.value=value;return}
  if(!import.meta.client)return
  let active=true
  onCleanup(()=>{active=false})
  try{const repo=getLocalRepository();const file=await repo.getMedia(value);const url=await repo.resolveMedia(value);if(active){filename.value=file?.name||'File tidak ditemukan';resolved.value=url}}
  catch{if(active)filename.value='File tidak dapat dibuka'}
},{immediate:true})
const values=computed(()=>Array.isArray(props.modelValue)?props.modelValue:[])
const groupValue=computed(()=>props.modelValue && typeof props.modelValue==='object' && !Array.isArray(props.modelValue)?props.modelValue as ContentPayload:{})
const loading=ref(false)
const uploadError=ref('')
function set(value:unknown){emit('update:modelValue',value)}
function input(e:Event){set((e.target as HTMLInputElement).value)}
function toggle(value:string,checked:boolean){set(checked?[...values.value,value]:values.value.filter(item=>item!==value))}
function editGroup(name:string,value:unknown){set({...groupValue.value,[name]:value})}
function editItem(index:number,name:string,value:unknown){set(values.value.map((item,i)=>i===index?{...item,[name]:value}:item))}
async function fileChange(event:Event){
 const target=event.target as HTMLInputElement
 const file=target.files?.[0];if(!file)return
 loading.value=true;uploadError.value=''
 try{if(props.field.accept && !props.field.accept.split(',').includes(file.type))throw new Error('Jenis file tidak sesuai.');set(await props.upload(file))}
 catch(e){uploadError.value=e instanceof Error?e.message:'Unggah gagal.'}
 finally{loading.value=false;target.value=''}
}
</script>
<template>
  <div v-if="field.type==='group'" class="rounded-xl border border-stone-200 p-4 sm:p-5">
    <p class="mb-3 font-semibold text-stone-900">{{ field.label }}</p>
    <div class="grid gap-4 sm:grid-cols-2">
      <AdminField v-for="child in field.fields" :key="child.name" :field="child" :model-value="groupValue[child.name]" :editing="editing" :upload="upload" @update:model-value="editGroup(child.name,$event)" />
    </div>
  </div>
  <div v-else-if="field.type==='repeat'" class="rounded-xl border border-stone-200 p-4 sm:p-5">
    <div class="mb-3 flex flex-wrap items-center justify-between gap-2"><p class="font-semibold text-stone-900">{{ field.label }}</p><button type="button" class="rounded-lg bg-church-100 px-3 py-2 text-xs font-semibold text-church-900" @click="set([...values,newRepeatItem(field)])">+ Tambah</button></div>
    <p v-if="!values.length" class="text-sm text-stone-500">Belum ada item.</p>
    <div v-for="(item,index) in values" :key="item.id??index" class="mb-3 space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3">
      <div class="flex justify-between text-xs font-medium text-stone-500"><span>Item {{ index+1 }}</span><button type="button" class="text-red-700" @click="set(values.filter((_,i)=>i!==index))">Hapus item</button></div>
      <AdminField v-for="child in field.fields" :key="child.name" :field="child" :model-value="item[child.name]" :upload="upload" @update:model-value="editItem(index,child.name,$event)" />
    </div>
  </div>
  <label v-else-if="field.type==='boolean'" class="flex min-h-12 items-center gap-3 rounded-lg border border-stone-200 p-3 text-sm font-medium text-stone-800"><input type="checkbox" :checked="modelValue===true" class="size-4 accent-church-700" @change="set(($event.target as HTMLInputElement).checked)">{{ field.label }}</label>
  <div v-else class="min-w-0 space-y-2">
    <label :for="inputId" class="block text-sm font-semibold text-stone-800">{{ field.label }}<span v-if="field.required" class="text-church-700"> *</span></label>
    <div v-if="field.type==='multi'" class="flex flex-wrap gap-2">
      <label v-for="option in field.options" :key="option.value" class="flex items-center gap-2 rounded-lg border border-stone-200 px-3 py-2 text-sm"><input type="checkbox" :checked="values.includes(option.value)" class="accent-church-700" @change="toggle(option.value,($event.target as HTMLInputElement).checked)">{{ option.label }}</label>
    </div>
    <textarea v-else-if="field.type==='textarea'" :id="inputId" :value="textValue" :required="field.required" rows="4" class="cms-input resize-y" @input="input"/>
    <textarea v-else-if="field.type==='lines'" :id="inputId" :value="values.join('\n')" rows="4" class="cms-input resize-y" @input="set(($event.target as HTMLTextAreaElement).value.split('\n'))"/>
    <select v-else-if="field.type==='select'" :id="inputId" :value="textValue" :required="field.required" :disabled="editing&&field.immutable" class="cms-input" @change="input"><option value="" disabled>Pilih...</option><option v-for="option in field.options" :key="option.value" :value="option.value">{{ option.label }}</option></select>
    <div v-else-if="field.type==='upload'" class="space-y-2">
      <div v-if="localFile" class="flex flex-wrap items-center gap-3 rounded-lg bg-church-50 p-3 text-sm"><span class="min-w-0 flex-1 break-all">{{ filename || 'Memuat file...' }}</span><button type="button" class="font-semibold text-red-700" @click="set('')">Lepas file</button></div>
      <input v-else :id="inputId" :value="textValue" type="url" :required="field.required" placeholder="https://..." class="cms-input" @input="input">
      <input type="file" :aria-label="'Unggah '+field.label" :accept="field.accept" :disabled="loading" class="block max-w-full text-xs file:mr-2 file:rounded-lg file:border-0 file:bg-church-100 file:px-3 file:py-2 file:font-semibold file:text-church-900" @change="fileChange">
      <p v-if="loading" class="text-xs text-stone-500">Mengunggah...</p><p v-if="uploadError" class="text-xs text-red-700" role="alert">{{ uploadError }}</p>
      <img v-if="resolved&&field.accept?.startsWith('image/')" :src="resolved" alt="Pratinjau foto" class="max-h-36 max-w-full rounded-lg object-contain" loading="lazy" referrerpolicy="no-referrer">
      <a v-else-if="resolved" :href="resolved" target="_blank" rel="noopener noreferrer" class="text-sm font-semibold text-church-700 underline">Buka file</a>
    </div>
    <input v-else-if="field.type==='datetime'" :id="inputId" type="datetime-local" :value="toLocalDateTime(modelValue)" :required="field.required" class="cms-input" @input="set(fromLocalDateTime(($event.target as HTMLInputElement).value))">
    <input v-else :id="inputId" :type="field.type||'text'" :value="textValue" :required="field.required" :readonly="editing&&field.immutable" class="cms-input" @input="input">
    <p v-if="field.hint" class="text-xs leading-relaxed text-stone-500">{{ field.hint }}</p>
  </div>
</template>
