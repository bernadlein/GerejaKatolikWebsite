export const contentModules = ['mass', 'announcements', 'bulletins', 'events', 'communities', 'sacraments', 'profile', 'liturgy', 'gallery'] as const
export type ContentModule = typeof contentModules[number]
export type StaffRole = 'admin' | 'editor'
export type ContentPayload = Record<string, unknown>
export interface ContentRecord {
  module: ContentModule
  key: string
  title: string
  payload: ContentPayload
  published: boolean
  updated_at: string
}
export interface ContentPage {
  items: ContentRecord[]
  total: number
}
export interface PublicContentResponse {
  configured: boolean
  items: ContentRecord[]
}
export interface GalleryPhoto {
  id: string
  title: string
  description?: string
  imageUrl: string
  date?: string
}
export interface ModuleStats {
  module: ContentModule
  published: number
  drafts: number
}
export function isContentModule(value: unknown): value is ContentModule {
  return typeof value === 'string' && (contentModules as readonly string[]).includes(value)
}
