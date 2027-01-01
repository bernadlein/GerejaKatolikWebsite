import type { ParishProfile } from './types'
export interface ParishRepository {
  getProfile(): Promise<ParishProfile | null>
}
