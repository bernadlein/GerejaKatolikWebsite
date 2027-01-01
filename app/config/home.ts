import { parishConfig } from './parish'
export type QuickLinkIcon = 'mass' | 'bulletin' | 'sacrament' | 'contact' | 'liturgy' | 'community'
export interface QuickLink {
  id: string
  title: string
  description: string
  icon: QuickLinkIcon
  to: string
}
export const homePageConfig = {
  hero: {
    eyebrow: 'Selamat Datang di',
    title: parishConfig.name,
    description: 'Bertumbuh bersama sebagai komunitas umat Katolik dalam iman, persaudaraan, dan pelayanan.',
    primaryAction: { label: 'Lihat Jadwal Misa', to: '/jadwal' },
    secondaryAction: { label: 'Tentang Paroki', to: '/tentang' },
  },
  quickLinks: {
    eyebrow: 'Pelayanan umat',
    title: 'Temukan yang Anda butuhkan',
    description: 'Informasi dan pelayanan paroki untuk mendampingi kehidupan iman Anda.',
    items: [
      { id: 'mass', title: 'Jadwal Misa', description: 'Perayaan Ekaristi dan jadwal mingguan.', icon: 'mass', to: '/jadwal' },
      { id: 'liturgy', title: 'Kalender Liturgi', description: 'Masa liturgi dan bacaan harian.', icon: 'liturgy', to: '/liturgi' },
      { id: 'bulletin', title: 'Warta Paroki', description: 'Pengumuman dan kabar terbaru.', icon: 'bulletin', to: '/warta' },
      { id: 'sacrament', title: 'Sakramen', description: 'Informasi pelayanan sakramen.', icon: 'sacrament', to: '/sakramen' },
      { id: 'community', title: 'Komunitas', description: 'Temukan komunitas dan pelayanan.', icon: 'community', to: '/komunitas' },
      { id: 'contact', title: 'Hubungi Paroki', description: 'Alamat dan kontak sekretariat.', icon: 'contact', to: '/kontak' },
    ] satisfies QuickLink[],
  },
}
