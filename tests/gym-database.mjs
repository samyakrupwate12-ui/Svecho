import { PGlite } from '@electric-sql/pglite';
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { today, id, view, enroll, pay, planData } from '../src/gym/model.mjs';
import { gymStore, publicStore } from '../src/gym/store.mjs';
const pg = await PGlite.create();
const exec = (q) => pg.exec(q);
const query = async (q, arr = []) => (await pg.query(q, arr)).rows;
const a = id(),
  b = id(),
  g = id(),
  other = id();
try {
  await exec(`create role authenticated; create role anon; create schema auth;
create function auth.uid() returns uuid language sql as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
grant usage on schema auth to authenticated,anon;
create table auth.users(id uuid primary key); insert into auth.users values('${a}'),('${b}');`);
  await exec(
    fs.readFileSync(
      'supabase/migrations/20261025000000_business_auth_profiles.sql',
      'utf8',
    ),
  );
  await exec(
    `grant select on public.businesses to authenticated,anon;insert into public.businesses(id,owner_id,name,slug,category,subcategory,city,google_review_url) values ('${g}','${a}','A Gym','gym-a','Gym','Gym','Nashik','https://example.com'),('${other}','${b}','B Gym','gym-b','Gym','Gym','Nashik','https://example.com');`,
  );
  await exec(
    fs.readFileSync(
      'supabase/migrations/20261225000000_gym_phase_one.sql',
      'utf8',
    ),
  );
  const owner = async (who) =>
    exec(
      `reset role;set role authenticated; set request.jwt.claim.sub='${who}';`,
    );
  const anon = async () =>
    exec("reset role; set role anon; set request.jwt.claim.sub='';");
  const client = {
    rpc: async (fn, args) => ({
      data: (
        await query(
          'select public.' +
            fn +
            '(' +
            Object.keys(args)
              .map((_, i) => '$' + (i + 1))
              .join(',') +
            ') val',
          Object.values(args),
        )
      )[0].val,
    }),
  };
  const store = gymStore(client, g),
    visitor = publicStore(client, 'gym-a');
  await owner(a);
  const start = await store.load(),
    next = structuredClone(start);
  assert.equal(start.settings.name, 'A Gym');
  const plan = {
    id: id(),
    ...planData({ name: 'One month', months: 1, fee: 1200 }),
    archived: false,
  };
  next.plans.push(plan);
  await store.save(start, next);
  await assert.rejects(() => store.save(start, next), /Records changed/);
  await anon();
  const pub = await visitor.load();
  assert.deepEqual(Object.keys(pub).sort(), ['plans', 'settings']);
  assert.equal(pub.plans[0].fee, 120000);
  await assert.rejects(() => query('select * from gym_members'));
  await assert.rejects(() => store.load());
  const f = {
    name: 'Demo Person',
    phone: '9999999999',
    plan: plan.id,
    consent: true,
    start: today(),
  };
  await visitor.submit(f);
  await visitor.submit(f);
  await owner(a);
  let db = await store.load();
  assert.equal(db.requests.length, 1);
  let copy = structuredClone(db);
  const mid = enroll(
    copy,
    { ...f, method: 'Cash', amount: '300' },
    { request: db.requests[0].id },
  );
  await store.save(db, copy);
  db = await store.load();
  assert.equal(db.requests.length, 0);
  assert.equal(view(db)[0].due, 90000);
  let x = structuredClone(db);
  x.payments.push({ ...x.payments[0], amount: 90001, id: id() });
  await assert.rejects(() => store.save(db, x), /amount/);
  x = structuredClone(db);
  pay(x, x.terms[0], 90000, 'UPI');
  await store.save(db, x);
  db = await store.load();
  x = structuredClone(db);
  enroll(
    x,
    { ...f, start: db.terms[0].end, method: 'Cash', amount: 1200 },
    { renew: mid },
  );
  x.logs.push({ member: mid, day: today(), kind: 'Welcome', id: id() });
  await store.save(db, x);
  db = await store.load();
  assert.equal(db.terms.length, 2);
  assert.equal(db.logs.length, 1);
  await owner(b);
  await assert.rejects(() => store.load());
  await assert.rejects(() => store.save(db, x), /access denied/);
  for (const table of [
    'members',
    'memberships',
    'plans',
    'settings',
    'payments',
    'reminders',
    'registrations',
  ])
    assert.equal((await query('select * from gym_' + table)).length, 0);
  await assert.rejects(() => query("update gym_members set name='bad'"));
  const bstore = gymStore(client, other);
  let otherDB = await bstore.load();
  x = structuredClone(otherDB);
  x.payments.push(db.payments[0]);
  await assert.rejects(() => bstore.save(otherDB, x), /foreign key/);
  await exec("reset role;delete from public.businesses where id='" + g + "';");
  assert.equal((await query('select * from gym_members')).length, 0);
  console.log(
    'PASS owner A, owner B, anonymous roles, grants, request deduplication, approval, partial receipt, stale write, overpayment rollback, renewal, reminder, FK, cascade.',
  );
} catch (e) {
  console.error(e.message, e.detail, e.where, e.stack?.slice(0, 480));
  process.exitCode = 1;
} finally {
  await pg.close();
}
