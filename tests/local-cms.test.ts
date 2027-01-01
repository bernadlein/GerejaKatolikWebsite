import 'fake-indexeddb/auto'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createLocalRepository} from '../app/infrastructure/cms/localRepository'
import {validatePayload} from '../shared/domain/cms/validation'
import {contentModules,type ContentRecord,type ContentModule,type ContentPayload} from '../shared/domain/cms/types'
const query={page:1,search:'',status:'all'}
const mass={label:'Misa uji',days:['monday'],location:'Gereja',time:'06:00'}
const fixtures:Record<ContentModule,ContentPayload>={
 mass,
 announcements:{title:'Pengumuman',summary:'Isi',publishedAt:'2027-01-01T07:00:00+07:00',priority:'normal'},
 bulletins:{title:'Warta',publishedAt:'2027-01-01T07:00:00+07:00'},
 events:{slug:'uji-kegiatan',title:'Kegiatan',summary:'Isi',category:'liturgi',startsAt:'2027-01-01T07:00:00+07:00',location:'Gereja'},
 communities:{slug:'uji-komunitas',name:'OMK',summary:'Isi',category:'youth'},
 sacraments:{slug:'baptis',title:'Baptis',subtitle:'Sakramen',summary:'Isi',description:'Deskripsi',icon:'baptism'},
 profile:{introduction:'Paroki',inauguration:{date:'2027-01-01',officiant:'Romo',description:'Peresmian'},patronSaint:{title:'St. Yosafat'}},
 liturgy:{date:'2027-01-01',title:'Santa Maria Bunda Allah',color:'white',sourceUrl:'https://example.org',readings:[{kind:'Injil',reference:'Luk 2:16-21'}]},
 gallery:{title:'Galeri',imageUrl:'https://example.org/image.png'},
}
test('all nine modules support create, edit, draft, publication and delete',async()=>{
 const repo=createLocalRepository(async()=>[],crypto.randomUUID())
 for(const module of contentModules){
   const row=await repo.save(module,fixtures[module],false)
   assert.equal((await repo.list(module,query)).total,1)
   assert.equal((await repo.publicContent(module)).items.length,0)
   const published=await repo.save(module,fixtures[module],true,row)
   assert.equal((await repo.publicContent(module,{key:row.key})).items.length,1)
   await assert.rejects(repo.save(module,fixtures[module],true,row),/berubah/)
   await repo.remove(published)
   assert.equal((await repo.list(module,query)).total,0)
 }
 assert.equal((await repo.stats()).length,9)
 await repo.close()
})
test('seed once, persistent content, pagination, status, search, and fixed identity',async()=>{
 const seed:ContentRecord={module:'mass',key:'original',title:'Misa awal',payload:mass,published:true,updated_at:new Date().toISOString()}
 const name=crypto.randomUUID()
 const repo=createLocalRepository(async()=>[seed],name)
 await repo.initialize()
 await repo.remove(seed)
 for(let i=0;i<26;i++)await repo.save('mass',{...mass,label:'Misa '+i},i%2===0)
 await repo.close()
 const reopened=createLocalRepository(async()=>[seed],name)
 assert.equal((await reopened.list('mass',query)).total,26)
 assert.equal((await reopened.list('mass',{...query,page:2})).items.length,1)
 assert.equal((await reopened.list('mass',{...query,status:'draft'})).total,13)
 assert.equal((await reopened.list('mass',{...query,search:'Misa 25'})).total,1)
 const row=await reopened.save('liturgy',fixtures.liturgy,true)
 await assert.rejects(reopened.save('liturgy',fixtures.liturgy,true),/sudah ada/)
 await assert.rejects(reopened.save('liturgy',{...fixtures.liturgy,date:'2027-01-02'},true,row),/Identitas/)
 assert.equal((await reopened.publicContent('liturgy',{month:'2027-02'})).items.length,0)
 await reopened.close()
})
test('media persists with stable references, public local preview resolves files, server rejects local scheme',async()=>{
 const name=crypto.randomUUID()
 const repo=createLocalRepository(async()=>[],name)
 const file=new File(['photo'],'test.png',{type:'image/png'})
 const ref=await repo.upload(file)
 const row=await repo.save('gallery',{title:'Foto',imageUrl:ref},true)
 assert.equal(validatePayload('gallery',row.payload).success,false)
 assert.equal(validatePayload('gallery',row.payload,'local').success,true)
 await assert.rejects(repo.save('gallery',{title:'Missing',imageUrl:'local-media://00000000-0000-0000-0000-000000000000'},true),/tidak ditemukan/)
 await assert.rejects(repo.upload(new File(['bad'],'a.html',{type:'text/html'})),/maksimal/)
 await repo.close()
 const reopened=createLocalRepository(async()=>[],name)
 const stored=await reopened.getMedia(ref)
 assert.equal(stored?.name,'test.png')
 assert.equal(await stored?.blob.text(),'photo')
 const publicRow=(await reopened.publicContent('gallery')).items[0]
 assert.match(String(publicRow?.payload.imageUrl),/^blob:/)
 const pdf=await reopened.upload(new File(['pdf'],'warta.pdf',{type:'application/pdf'}))
 await reopened.save('bulletins',{...fixtures.bulletins,pdfUrl:pdf},true)
 assert.match(String((await reopened.publicContent('bulletins')).items[0]?.payload.pdfUrl),/^blob:/)
 await reopened.close()
})
