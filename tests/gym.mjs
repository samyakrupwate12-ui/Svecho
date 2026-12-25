import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blank,
  id,
  today,
  date,
  enroll,
  view,
  expiry,
  pay,
  register,
  paise,
} from '../src/gym/model.mjs';
import { importRows } from '../src/gym/files.mjs';

const gym = () => {
  const db = blank();
  db.plans.push({
    id: id(),
    name: 'Monthly',
    fee: 120000,
    months: 1,
    archived: false,
  });
  const f = {
    name: 'Sample Member',
    phone: '+91 90000 00001',
    start: today(),
    plan: db.plans[0].id,
    method: 'UPI',
    amount: 400,
  };
  return { db, f };
};
test('month ends, leap years and rupees', () => {
  assert.equal(expiry('2028-01-31', 1), '2028-02-29');
  assert.equal(expiry('2028-02-29', 12), '2029-02-28');
  assert.equal(paise('19.99'), 1999);
  assert.throws(() => paise('123.455'));
});
test('approval requires payment and allows partial settlement', () => {
  const { db, f } = gym();
  register(db, f);
  assert.throws(() => register(db, f));
  const request = db.requests[0].id;
  assert.throws(() =>
    enroll(structuredClone(db), { ...f, amount: 0 }, { request }),
  );
  const renew = enroll(db, f, { request });
  assert.equal(db.requests[0].state, 'Approved');
  assert.equal(view(db)[0].due, 80000);
  const t = db.terms[0];
  assert.throws(() => pay(db, t, 80001, 'UPI'));
  assert.throws(() => enroll(db, { ...f, start: t.end }, { renew }));
  pay(db, t, 80000, 'Cash');
  assert.throws(() => enroll(db, { ...f, start: date(t.end, -1) }, { renew }));
  enroll(db, { ...f, start: t.end }, { renew });
  assert.equal(view(db)[0].end, expiry(t.end, 1));
  assert.equal(view(db)[0].status, 'Active');
  assert.equal(view(db, view(db)[0].end)[0].status, 'Expired');
  db.plans[0].fee = 200000;
  assert.equal(view(db)[0].due, 80000);
});
test('CSV/XLSX import checks plan, date, consent and duplicate phone', () => {
  const { db } = gym();
  const record = [
    'Demo Member',
    '9000000002',
    'Monthly',
    today(),
    '1200',
    'Cash',
    today(),
    'Yes',
  ];
  importRows(db, [record]);
  assert.equal(db.members[0].consent, true);
  assert.throws(() => importRows(db, [record]), /Phone already exists/);
  assert.throws(
    () => importRows(gym().db, [[...record.slice(0, 7), 'Sure']]),
    /Consent/,
  );
  assert.throws(() =>
    importRows(gym().db, [
      [...record.slice(0, 2), 'Unknown', ...record.slice(3)],
    ]),
  );
});
