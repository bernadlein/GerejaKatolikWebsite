import {test} from 'node:test'
import assert from 'node:assert/strict'
import {validatePayload,fixedContentKey,contentMutationSchema} from '../shared/domain/cms/validation'
import {presentWeeklyMassSchedule} from '../app/presenters/mass/presentWeeklyMassSchedule'

test('CMS validates routine and one-off mass schedules',()=>{
 const base={label:'Misa',location:'Gereja',time:'18:00',days:['monday']}
 assert.equal(validatePayload('mass',base).success,true)
 assert.equal(validatePayload('mass',{...base,days:[],date:'2027-02-10',replacesRegular:true}).success,true)
 assert.equal(validatePayload('mass',{...base,date:'2027-02-10'}).success,false)
 assert.equal(validatePayload('mass',{...base,time:'25:00'}).success,false)
 assert.equal(validatePayload('mass',{...base,days:[],date:'2027-02-30'}).success,false)
})
test('CMS rejects unsafe links and invalid date ranges',()=>{
 assert.equal(validatePayload('gallery',{title:'Foto',imageUrl:'javascript:alert(1)'}).success,false)
 assert.equal(validatePayload('announcements',{title:'Info',summary:'Isi',publishedAt:'2027-01-02T10:00:00+07:00',expiresAt:'2027-01-01T10:00:00+07:00',priority:'normal'}).success,false)
 assert.equal(contentMutationSchema.safeParse({payload:{},published:'true'}).success,false)
})
test('Liturgical date is a stable key and reading kinds cannot duplicate',()=>{
 const input={date:'2027-02-10',title:'Rabu Abu',color:'purple',sourceUrl:'https://example.com/calendar',readings:[{kind:'Injil',reference:'Mat. 6:1-6'}]}
 const valid=validatePayload('liturgy',input)
 assert.ok(valid.success)
 assert.equal(fixedContentKey('liturgy',valid.data),'2027-02-10')
 assert.equal(validatePayload('liturgy',{...input,readings:[...input.readings,...input.readings]}).success,false)
 assert.equal(validatePayload('liturgy',{...input,sourceUrl:'http://example.com'}).success,false)
})
test('Schedule presenter supports arbitrary CMS records and preserves location',()=>{
 const rows=presentWeeklyMassSchedule([{id:'random-1',days:['monday','wednesday'],time:'18:00',label:'Misa',location:'Kapel'},{id:'random-2',days:['monday','wednesday'],time:'06:00',label:'Misa',location:'Kapel'},{id:'event-1',days:[],date:'2027-12-25',time:'06:00',label:'Natal',location:'Gereja'}])
 assert.equal(rows.length,1)
 assert.deepEqual(rows[0]?.times,['06:00','18:00'])
 assert.equal(rows[0]?.location,'Kapel')
})
