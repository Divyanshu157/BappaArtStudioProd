import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const db = new PGlite();
const uid = '12345678-1234-1234-1234-123456789abc';
const product = "insert into public.products(id,title,dimensions,category,price) values ('"+uid+"','Test','12 in','New',500)";
const file = "insert into storage.objects values ('artwork','uploads/"+uid+".webp','"+uid+"')";
const setup = await readFile('supabase/setup.sql','utf8');
try {
  // Minimal Supabase schema and token stand-ins. Run the actual policies unchanged.
  await db.exec(`
    create role anon;
    create role authenticated;
    create schema auth;
    create schema storage;
    create table auth.identities(user_id uuid,provider text,identity_data jsonb);
    create function auth.uid() returns uuid language sql as $$ select '${uid}'::uuid $$;
    create function auth.jwt() returns jsonb language sql as $$ select current_setting('test.jwt')::jsonb $$;
    create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
    create table storage.objects(bucket_id text, name text,owner_id text);
    alter table storage.objects enable row level security;
    grant usage on schema auth,storage to authenticated,anon;
    grant all on storage.objects to authenticated,anon;
  `);
  await db.exec(setup.replace(/^\uFEFF/,''));
  await db.exec(await readFile('supabase/product-deletion.sql','utf8'));
  const removeOriginal = 'insert into public.removed_collection values (3)';
  const restoreOriginal = 'delete from public.removed_collection where id = 3';
  const deleteUpload = "delete from public.products where id = '"+uid+"'";
  await db.exec('set role anon; select * from public.products;');
  for (const sql of [product,file,removeOriginal,restoreOriginal,deleteUpload,'select public.is_studio_admin()']) await assert.rejects(db.exec(sql),{code:'42501'});
  const first = 'divyanshusharma7860@gmail.com';
  const second = 'sharmapriyanshi584@gmail.com';
  for (const [email,verified,method,expected] of [
    ['visitor@example.org',true,'oauth',false],[first,false,'oauth',false],
    [first,true,'password',false],[first,true,'oauth',true],[second,true,'oauth',true]
  ]) {
    await db.exec('reset role; truncate auth.identities,storage.objects,public.products;');
    await db.query("insert into auth.identities values ($1,'google',$2)",[uid,JSON.stringify({email,email_verified:verified})]);
    await db.query("select set_config('test.jwt',$1,false)",[JSON.stringify({email,amr:[{method}]})]);
    await db.exec('set role authenticated');
    const result = await db.query('select public.is_studio_admin() as allowed');
    assert.equal(result.rows[0].allowed,expected);
    if (expected) {
      await db.exec(removeOriginal);
      await assert.rejects(db.exec('insert into public.removed_collection values (25)'), {code:'23514'});
      await db.exec('set role anon');
      assert.equal((await db.query('select id from public.removed_collection')).rows[0].id,3);
      await db.exec('set role authenticated');
      await db.exec(restoreOriginal);
      assert.equal((await db.query('select * from public.removed_collection')).rows.length,0);
      await db.exec(file);
      await db.exec(file.replace('.webp','-small.webp'));
      await db.exec('reset role');
      await db.exec("update storage.objects set owner_id = 'different-admin'");
      await db.exec("insert into storage.objects values ('artwork','collection-v1/ganesh-g1.webp','studio')");
      await db.exec('set role authenticated');
      await db.exec(product);
      await db.exec('delete from storage.objects');
      assert.equal((await db.query('select * from storage.objects')).rows.length,2);
      await db.exec(deleteUpload);
      assert.equal((await db.query('select * from public.products')).rows.length,0);
      await db.exec('delete from storage.objects');
      await db.exec('reset role');
      assert.deepEqual((await db.query('select name from storage.objects')).rows,[{name:'collection-v1/ganesh-g1.webp'}]);
      await db.exec('set role authenticated');
      await assert.rejects(db.exec(file.replace('uploads/','collection-v1/')),{code:'42501'});
    } else {
      await db.exec('reset role');
      await db.exec(product);
      await db.exec(removeOriginal);
      await db.exec(file);
      await db.exec('set role authenticated');
      await db.exec(deleteUpload);
      await db.exec(restoreOriginal);
      await db.exec('delete from storage.objects');
      await db.exec('reset role');
      for (const table of ['public.products','public.removed_collection','storage.objects'])
        assert.equal((await db.query('select * from '+table)).rows.length,1);
      await db.exec('truncate public.products,public.removed_collection,storage.objects;set role authenticated');
      for (const sql of [product,file,removeOriginal]) await assert.rejects(db.exec(sql),{code:'42501'});
    }
  }
  console.log('Passed gallery permission checks.');
} finally {await db.close()}
