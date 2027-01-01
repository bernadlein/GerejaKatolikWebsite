export type LiturgicalSeason = 'advent' | 'christmas' | 'ordinary' | 'lent' | 'triduum' | 'easter'
export type LiturgicalColor = 'white' | 'green' | 'purple' | 'red' | 'rose' | 'none'
export type ReadingKind = 'Bacaan pertama' | 'Mazmur tanggapan' | 'Bacaan kedua' | 'Injil'
export interface ReadingReference {
  kind: ReadingKind
  reference: string
}
export interface LiturgicalCelebration {
  title: string
  color: LiturgicalColor
  readings?: ReadingReference[]
  reflection?: string
}
export interface LiturgicalDay {
  date: string
  season: LiturgicalSeason
  seasonColor: LiturgicalColor
  sundayCycle: 'A' | 'B' | 'C'
  weekdayCycle: 'I' | 'II'
  celebration?: LiturgicalCelebration
  sourceUrl: string
}
export interface LiturgicalRepository {
  getCelebration(date: string): LiturgicalCelebration | undefined
  getSourceUrl(date: string): string
}
