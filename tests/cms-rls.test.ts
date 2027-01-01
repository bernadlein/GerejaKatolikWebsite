import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {PGlite} from '@electric-sql/pglite'

test('SQL migration and seed enforce public/staff/admin boundaries in PostgreSQL',async()=>{
 const db=new PGlite()
 const editor='00000000-0000-4000-8000-000000000001'
 const admin='00000000-0000-4000-8000-000000000002'
 const outsider='00000000-0000-4000-8000-000000000003'
 try{
  // Emulate the narrow Supabase platform schema used by the migration.
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth; create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
    grant usage on schema auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;
    create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
    create table storage.objects(id bigint generated always as identity,bucket_id text);
    alter table storage.objects enable row level security;
    grant usage on schema storage to anon,authenticated; grant insert,select on storage.objects to authenticated;
    insert into auth.users values ('${editor}'),('${admin}'),('${outsider}');
  `)
  await db.exec(readFileSync('supabase/migrations/202701010001_parish_cms.sql','utf8'))
  await db.exec(readFileSync('supabase/migrations/202701010002_seed_existing_content.sql','utf8'))
  await db.exec(`insert into public.parish_staff(user_id,role) values ('${editor}','editor'),('${admin}','admin'); insert into public.parish_content(module,key,title,payload,published) values ('gallery','draft-test','Draft','{}',false);`)
  async function asRole(role:string,user=''){
   await db.exec(`reset role; select set_config('request.jwt.claim.sub','${user}',false); set role ${role};`)
  }
  await asRole('anon')
  assert.equal((await db.query("select key from public.parish_content where key='draft-test'")).rows.length,0)
  assert.ok((await db.query("select key from public.parish_content where module='mass'")).rows.length>0)
  await assert.rejects(db.exec("insert into public.parish_content(module,key,title,payload) values ('gallery','anon-test','Anon','{}')"))
  await asRole('authenticated',outsider)
  assert.equal((await db.query('select * from public.parish_staff')).rows.length,0)
  assert.equal((await db.query("select key from public.parish_content where key='draft-test'")).rows.length,0)
  await assert.rejects(db.exec("insert into public.parish_content(module,key,title,payload) values ('gallery','outside-test','Outside','{}')"))
  await assert.rejects(db.exec(`insert into public.parish_staff(user_id,role) values ('${outsider}','admin')`))
  await asRole('authenticated',editor)
  assert.equal((await db.query("select key from public.parish_content where key='draft-test'")).rows.length,1)
  await db.exec("insert into public.parish_content(module,key,title,payload,published) values ('gallery','editor-test','Editor','{}',false)")
  await db.exec("update public.parish_content set published=true where key='editor-test'")
  await db.exec("delete from public.parish_content where key='editor-test'")
  assert.equal((await db.query("select key from public.parish_content where key='editor-test'")).rows.length,1)
  await asRole('anon')
  assert.equal((await db.query("select key from public.parish_content where key='editor-test'")).rows.length,1)
  await asRole('authenticated',admin)
  await db.exec("delete from public.parish_content where key='editor-test'")
  assert.equal((await db.query("select key from public.parish_content where key='editor-test'")).rows.length,0)
  assert.ok((await db.query("select action from public.parish_content_audit where content_key='editor-test' and action='DELETE'")).rows.length>0)
 }finally{await db.close()}
})
