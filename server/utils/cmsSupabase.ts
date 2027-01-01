import { createClient } from '@supabase/supabase-js'
import type { H3Event } from 'h3'
import type { StaffRole } from '#shared/domain/cms/types'

export function cmsClient(event: H3Event, token?: string) {
  const { supabaseUrl, supabaseKey } = useRuntimeConfig(event).public
  if (!supabaseUrl || !supabaseKey) return null
  return createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    ...(token ? { global: {headers: { Authorization: 'Bearer ' + token } } } : {}),
  })
}
export async function requireStaff(event: H3Event) {
  setResponseHeader(event, 'Cache-Control', 'private, no-store')
  const token = getHeader(event, 'authorization')?.match(/^Bearer (\S+)$/i)?.[1]
  if (!token) throw createError({statusCode: 401, statusMessage: 'Silakan login kembali'})
  const client = cmsClient(event, token)
  if (!client) throw createError({statusCode: 503,statusMessage:'Supabase belum dikonfigurasi'})
  const {data: {user}, error} = await client.auth.getUser(token)
  if (error || !user) throw createError({statusCode: 401,statusMessage:'Sesi tidak valid'})
  const {data: staff, error: staffError} = await client.from('parish_staff').select('role').eq('user_id', user.id).maybeSingle()
  if (staffError) throw createError({statusCode:503,statusMessage:'Pemeriksaan akses gagal'})
  if (!staff || !['admin','editor'].includes(staff.role)) throw createError({statusCode:403,statusMessage:'Akun ini tidak memiliki akses pengelola'})
  return {client, user, role: staff.role as StaffRole}
}
