import { z } from 'zod'
import { parseDate, MIN_YEAR, MAX_YEAR } from '../liturgy/date'
import type { ContentModule, ContentPayload } from './types'
import { isLocalMediaReference } from './media'

const text = (max = 200) => z.string().trim().min(1, 'Wajib diisi').max(max)
const optionalText = (max = 4000) => z.preprocess(v => v === '' || v == null ? undefined : v, z.string().trim().max(max).optional())
const description = text(10000)
const url = z.string().trim().max(2000).refine(v => {
  try { return new URL(v).protocol === 'https:' } catch { return false }
}, 'Gunakan URL HTTPS yang valid')
const optionalURL = z.preprocess(v => v === '' || v == null ? undefined : v, url.optional())
const slug = z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Gunakan huruf kecil, angka, dan tanda hubung')
const date = z.string().refine(v => { try { parseDate(v); return true } catch { return false } }, 'Tanggal tidak valid')
const instant = z.string().refine(v => /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v)), 'Tanggal dan waktu tidak valid')
const optionalInstant = z.preprocess(v => v === '' || v == null ? undefined : v, instant.optional())
const optionalDate = z.preprocess(v => v === '' || v == null ? undefined : v, date.optional())
const email = z.preprocess(v => v === '' || v == null ? undefined : v, z.email().max(200).optional())
const days = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'] as const
const step = z.object({ id: text(120), title: text(), description: optionalText() })
const path = z.string().max(2000).refine(v => v.startsWith('/') && !v.startsWith('//') && !v.includes('\\') || url.safeParse(v).success, 'Gunakan path internal atau URL HTTPS')
function createSchemas(local: boolean) {
  const media = local ? z.union([url, z.string().refine(isLocalMediaReference, 'Referensi media lokal tidak valid')]) : url
  const optionalMedia = z.preprocess(v => v === '' || v == null ? undefined : v, media.optional())
  return {
  mass: z.object({ label: text(), days: z.array(z.enum(days)).max(7).refine(v => new Set(v).size === v.length), date: optionalDate, replacesRegular: z.boolean().default(false), time: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Jam harus HH:mm'), location: text() }).refine(v => v.date ? v.days.length === 0 : v.days.length > 0 && !v.replacesRegular, {path:['days'],message:'Pilih hari untuk jadwal rutin, atau tanggal khusus tanpa memilih hari.'}),
  announcements: z.object({ title: text(), summary: description, publishedAt: instant, expiresAt: optionalInstant, priority: z.enum(['normal','important']), action: z.preprocess(v => v && typeof v === 'object' && !Object.values(v).some(Boolean) ? undefined : v, z.object({ label: text(100), to: path }).optional()) }).refine(v => !v.expiresAt || new Date(v.expiresAt) > new Date(v.publishedAt), {path:['expiresAt'],message:'Tanggal kedaluwarsa harus setelah tanggal publikasi'}),
  bulletins: z.object({ title: text(), publishedAt: instant, liturgicalLabel: optionalText(200), description: optionalText(), pdfUrl: optionalMedia }),
  events: z.object({ slug, title: text(), summary: text(1000), description: optionalText(10000), category: z.enum(['liturgi','pastoral','komunitas','sosial','formasi','lainnya']), startsAt: instant, endsAt: optionalInstant, location: text(), address: optionalText(300), coverImage: optionalMedia, registration: z.object({ enabled: z.boolean(), label: optionalText(100), url: optionalURL }).optional(), contact: z.object({ name: optionalText(120), phone: optionalText(30) }).optional(), featured: z.boolean().default(false) }).refine(v => !v.endsAt || new Date(v.endsAt) >= new Date(v.startsAt), {path:['endsAt'],message:'Waktu selesai tidak boleh mendahului waktu mulai'}),
  communities: z.object({ slug, name: text(), shortName: optionalText(50), summary: text(1000), description: optionalText(10000), category: z.enum(['youth','children','family','women','liturgy','devotional','music','social','formation','other']), activities: z.array(step).max(100).default([]), meeting: z.object({ schedule: optionalText(200), location: optionalText(200) }).optional(), coordinator: z.object({ name: optionalText(120), role: optionalText(120), phone: optionalText(30), email }).optional(), joinInfo: optionalText(), coverImage: optionalMedia, featured: z.boolean().default(false) }),
  sacraments: z.object({ slug: z.enum(['baptis','komuni-pertama','krisma','perkawinan','pengurapan-orang-sakit','rekonsiliasi','tahbisan']), title: text(), subtitle: text(), summary: text(1000), description, icon: z.enum(['baptism','communion','confirmation','marriage','anointing','reconciliation','orders']), requirements: z.preprocess(v => Array.isArray(v) ? v.filter(x => typeof x === 'string' && x.trim()) : v, z.array(text(500)).max(100).default([])), process: z.array(step).max(100).default([]), contactNote: optionalText(), detailsPublished: z.boolean().default(false) }),
  profile: z.object({ introduction: description, inauguration: z.object({ date, officiant: text(), description }), history: z.array(z.object({ ...step.shape, description, year: optionalText(20), date: optionalDate })).max(100).default([]), patronSaint: z.object({ title: text(), description: optionalText(10000), image: optionalMedia, published: z.boolean().default(false) }), vision: optionalText(), missions: z.array(z.object({ id: text(120), text: text(1000) })).max(100).default([]), pastors: z.array(z.object({ id: text(120), name: text(), role: text(), period: optionalText(100), photo: optionalMedia })).max(100).default([]), historyPublished: z.boolean().default(false), visionMissionPublished: z.boolean().default(false), pastorsPublished: z.boolean().default(false) }),
  liturgy: z.object({ date: date.refine(v => Number(v.slice(0,4)) >= MIN_YEAR && Number(v.slice(0,4)) <= MAX_YEAR, 'Tahun di luar rentang kalender'), title: text(), color: z.enum(['white','green','purple','red','rose','none']), sourceUrl: url, readings: z.array(z.object({ kind: z.enum(['Bacaan pertama','Mazmur tanggapan','Bacaan kedua','Injil']), reference: text(500) })).max(4).refine(v => new Set(v.map(r => r.kind)).size === v.length, 'Jenis bacaan tidak boleh berulang').default([]), reflection: optionalText(10000) }),
  gallery: z.object({ title: text(), description: optionalText(1000), imageUrl: media, date: optionalDate }),
} satisfies Record<ContentModule, z.ZodType>
}
const schemas = createSchemas(false)
const localSchemas = createSchemas(true)

export function validatePayload(module: ContentModule, input: unknown, mode: 'remote' | 'local' = 'remote') {
  return (mode === 'local' ? localSchemas : schemas)[module].safeParse(input)
}
export function contentTitle(module: ContentModule, payload: ContentPayload): string {
  return module === 'profile' ? 'Profil Paroki' : String(payload[module === 'mass' ? 'label' : module === 'communities' ? 'name' : 'title'] ?? '')
}
export function fixedContentKey(module: ContentModule, payload: ContentPayload): string | undefined {
  if (module === 'profile') return 'parish'
  if (module === 'liturgy') return String(payload.date)
  if (['events','communities','sacraments'].includes(module)) return String(payload.slug)
}
export const contentMutationSchema = z.object({ key: z.string().min(1).max(120).optional(), payload: z.record(z.string(), z.unknown()), published: z.boolean(), expectedUpdatedAt: instant.optional() })
