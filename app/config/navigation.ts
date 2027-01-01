export interface NavigationItem {
  label: string
  to: string
}

export const mainNavigation: NavigationItem[] = [
  { label: 'Beranda', to: '/' },
  { label: 'Jadwal', to: '/jadwal' },
  { label: 'Liturgi', to: '/liturgi' },
  { label: 'Warta', to: '/warta' },
  { label: 'Kegiatan', to: '/kegiatan' },
  { label: 'Komunitas', to: '/komunitas'},
  { label: 'Sakramen', to: '/sakramen' },
  { label: 'Galeri', to: '/galeri' },
  { label: 'Tentang', to: '/tentang' },
  { label: 'Kontak', to: '/kontak' },
]
