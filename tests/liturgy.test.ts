import { test } from 'node:test'
import assert from 'node:assert/strict'
import { adventSunday, baptism, easterSunday, getLiturgicalDay, getSeason, principalCelebrations } from '../shared/domain/liturgy/calendar'
import { dateKey, parseDate, todayInTimezone } from '../shared/domain/liturgy/date'

test('2027 dates match Keuskupan Surabaya, Tradisi Liturgi 2023, pp. 10–11', () => {
  assert.equal(dateKey(easterSunday(2027)), '2027-03-28')
  assert.equal(dateKey(adventSunday(2027)), '2027-11-28')
  const celebrations = principalCelebrations(2027)
  assert.equal(celebrations['2027-02-10']?.title, 'Rabu Abu')
  assert.equal(celebrations['2027-05-06']?.title, 'Hari Raya Kenaikan Tuhan')
  assert.equal(celebrations['2027-05-16']?.title, 'Hari Raya Pentakosta')
  assert.equal(celebrations['2027-05-30']?.title, 'Hari Raya Tubuh dan Darah Kristus')
})
test('Liturgical year changes at Advent rather than January', () => {
  const before = getLiturgicalDay('2027-11-27', undefined, '')
  const after = getLiturgicalDay('2027-11-28', undefined, '')
  assert.deepEqual([before.sundayCycle, before.weekdayCycle, before.season], ['B', 'I', 'ordinary'])
  assert.deepEqual([after.sundayCycle, after.weekdayCycle, after.season], ['C', 'II', 'advent'])
})
test('season boundaries including Easter Triduum', () => {
  for (const [key, season] of [
    ['2027-01-10', 'christmas'], ['2027-01-11', 'ordinary'],
    ['2027-02-09', 'ordinary'], ['2027-02-10', 'lent'],
    ['2027-03-24', 'lent'], ['2027-03-25', 'triduum'],
    ['2027-03-27', 'triduum'], ['2027-03-28', 'easter'],
    ['2027-05-16', 'easter'], ['2027-05-17', 'ordinary'],
    ['2027-12-24', 'advent'], ['2027-12-25', 'christmas'],
  ]) assert.equal(getSeason(parseDate(key!)), season)
  assert.equal(dateKey(baptism(2028)), '2028-01-09')
  assert.equal(dateKey(baptism(2029)), '2029-01-08')
})
test('Indonesia timezone, invalid date rejection and leap day', () => {
  assert.equal(todayInTimezone('Asia/Jakarta', new Date('2026-12-31T17:01:00Z')), '2027-01-01')
  assert.equal(dateKey(parseDate('2028-02-29')), '2028-02-29')
  assert.throws(() => parseDate('2027-02-29'))
  assert.throws(() => parseDate('2027-2-10'))
})
