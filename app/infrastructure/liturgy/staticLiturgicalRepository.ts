import { principalCelebrations } from '#shared/domain/liturgy/calendar'
import type { LiturgicalCelebration, LiturgicalRepository, ReadingReference } from '#shared/domain/liturgy/types'

// References (not copyrighted Bible text); selected celebrations from Iman Katolik.
// Unavailable dates always link to the monthly calendar instead of inventing readings.
const references: Record<string, string[]> = {
  '2027-01-01': ['Bil. 6:22-27', 'Mzm. 67:2-3,5,6,8', 'Gal. 4:4-7', 'Luk. 2:16-21'],
  '2027-01-03': ['Yes. 60:1-6', 'Mzm. 72:2,7-8,10-11,12-13', 'Ef. 3:2-3a,5-6', 'Mat. 2:1-12'],
  '2027-01-02': ['1Yoh. 2:22-28', 'Mzm. 98:1,2-3ab,3cd-4', 'Yoh. 1:19-28'],
  '2027-01-04': ['1Yoh. 3:22-4:6', 'Mzm. 2:7-8,10-11', 'Mat. 4:12-17,23-25'],
  '2027-01-05': ['1Yoh. 4:7-10', 'Mzm. 72:2,3-4ab,7-8', 'Mrk. 6:34-44'],
  '2027-01-06': ['1Yoh. 4:11-18', 'Mzm. 72:2,10-11,12-13', 'Mrk. 6:45-52'],
  '2027-01-07': ['1Yoh. 4:19-5:4', 'Mzm. 72:2,14,15bc,17', 'Luk. 4:14-22a'],
  '2027-01-08': ['1Yoh. 5:5-13', 'Mzm. 147:12-13,14-15,19-20', 'Luk. 5:12-16'],
  '2027-01-09': ['1Yoh. 5:14-21', 'Mzm. 149:1-2,3-4,5,6a,9b', 'Yoh. 3:22-30'],
  '2027-01-10': ['Yes. 55:1-11', 'MT Yes. 12:2-3,4bcd,5-6', '1Yoh. 5:1-9', 'Mrk. 1:7-11'],
  '2027-02-10': ['Yl. 2:12-18', 'Mzm. 51:3-4,5-6a,12-13,14,17', '2Kor. 5:20-6:2', 'Mat. 6:1-6,16-18'],
  '2027-03-28': ['Kis. 10:34a,37-43', 'Mzm. 118:1-2,16ab-17,22-23', 'Kol. 3:1-4 atau 1Kor. 5:6b-8', 'Yoh. 20:1-9'],
  '2027-05-16': ['Kis. 2:1-11', 'Mzm. 104:1ab,24ac,29c-30,31,34', 'Gal. 5:16-25', 'Yoh. 15:26-27; 16:12-15'],
  '2027-02-07': ['Ayb. 7:1-4,6-7', 'Mzm. 147:1-2,3-4,5-6', '1Kor. 9:16-19,22-23', 'Mrk. 1:29-39'],
  '2027-05-06': ['Kis. 1:1-11', 'Mzm. 47:2-3,6-7,8-9', 'Ef. 1:17-23 atau Ef. 4:1-13 atau Ef. 4:1-7,11-13', 'Mrk. 16:15-20'],
}
const overrides: Record<string, LiturgicalCelebration> = {
  '2027-01-02': { title: 'Peringatan St. Basilius Agung dan Gregorius Nazianze', color: 'white' },
  '2027-01-04': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-01-05': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-01-06': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-01-07': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-01-08': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-01-09': { title: 'Hari biasa sesudah Penampakan Tuhan', color: 'white' },
  '2027-02-07': { title: 'Minggu Biasa V', color: 'green' },
}
const cache = new Map<number, Record<string, LiturgicalCelebration>>()
export const staticLiturgicalRepository: LiturgicalRepository = {
  getCelebration(date) {
    const year = Number(date.slice(0, 4))
    if (!cache.has(year)) cache.set(year, principalCelebrations(year))
    const celebration = overrides[date] ?? cache.get(year)?.[date]
    const refs = references[date]
    const kinds: ReadingReference['kind'][] = refs?.length === 3 ? ['Bacaan pertama', 'Mazmur tanggapan', 'Injil'] : ['Bacaan pertama', 'Mazmur tanggapan', 'Bacaan kedua', 'Injil']
    return celebration && refs ? { ...celebration, readings: refs.map((reference, index) => ({ kind: kinds[index]!, reference })) } : celebration
  },
  getSourceUrl(date) {
    // Only link directly to years verified to exist; annual index remains available.
    return ['2026', '2027'].includes(date.slice(0, 4))
      ? `https://www.imankatolik.or.id/kalender.php?b=${date.slice(5, 7)}&t=${date.slice(0, 4)}`
      : 'https://imankatolik.or.id/kalenderliturgi.html'
  },
}
