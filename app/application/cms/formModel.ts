import type { FieldConfig } from '~/config/admin/modules'
import type { ContentPayload } from '#shared/domain/cms/types'
import { getZonedDateParts } from '#shared/utils/dateTime'
const pad=(value:number)=>String(value).padStart(2,'0')
export function toLocalDateTime(value:unknown):string{
  if(typeof value!=='string'||!value||!Number.isFinite(Date.parse(value))) return ''
  const p=getZonedDateParts(new Date(value),'Asia/Jakarta')
  return `${p.year}-${pad(p.month)}-${pad(p.day)}T${pad(p.hour)}:${pad(p.minute)}`
}
export function fromLocalDateTime(value:string):string{
  return value?value+':00+07:00':''
}
export function newFieldValue(field:FieldConfig):unknown{
  if(field.default!==undefined)return field.default
  if(field.type==='boolean')return false
  if(field.type==='repeat'||field.type==='multi'||field.type==='lines')return []
  if(field.type==='group')return createForm(field.fields??[])
  return ''
}
export function createForm(fields:FieldConfig[],initial:ContentPayload={}):ContentPayload{
  return Object.fromEntries(fields.map(field=>{
    const value=initial[field.name]
    return [field.name,value!==undefined?JSON.parse(JSON.stringify(value)):newFieldValue(field)]
  }))
}
export function newRepeatItem(field:FieldConfig):ContentPayload{
  return {...(field.itemId?{id:crypto.randomUUID()}:{}),...createForm(field.fields??[])}
}
