<script setup lang="ts">
import {isContentModule} from '#shared/domain/cms/types'
definePageMeta({layout:'admin',key:route=>route.path})
const module=String(useRoute().params.module)
if(!isContentModule(module))throw createError({statusCode:404,statusMessage:'Modul tidak ditemukan'})
useSeoMeta({title:'Kelola konten',robots:'noindex,nofollow'})
</script>
<template><AdminContentManager :module="module" /></template>
