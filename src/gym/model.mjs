export const id = () => crypto.randomUUID();
export const today = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const date = (d, n = 0) =>
  new Date(Date.parse(d + 'T00:00Z') + n * 86400000).toISOString().slice(0, 10);
export const show = (d, year = false) =>
  new Date(d + 'T00:00Z').toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: year ? 'numeric' : undefined,
    timeZone: 'UTC',
  });
export const money = (n) =>
  '₹' + (n / 100).toLocaleString('en-IN', { maximumFractionDigits: 2 });
export const paise = (x) => {
  check(/^\d{1,7}(\.\d{1,2})?$/.test(String(x)), 'Enter a valid amount.');
  return Math.round(Number(x) * 100);
};
export function check(ok, message) {
  if (!ok) throw Error(message);
}
export function phone(s) {
  let v = String(s)
    .replace(/[ ()-]/g, '')
    .replace(/^\+?91(?=\d{10}$)/, '');
  check(/^[6-9]\d{9}$/.test(v), 'Enter a 10-digit Indian mobile number.');
  return v;
}
export function validDay(s) {
  check(
    /^20\d\d-\d\d-\d\d$/.test(s) && date(s) === s,
    'Use a valid date, YYYY-MM-DD.',
  );
  return s;
}
export function expiry(start, months) {
  let d = new Date(validDay(start) + 'T00:00Z'),
    day = d.getUTCDate();
  d.setUTCDate(1);
  d.setUTCMonth(d.getUTCMonth() + Number(months));
  const last = new Date(
    Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
  ).getUTCDate();
  d.setUTCDate(Math.min(day, last));
  return d.toISOString().slice(0, 10);
}
export const sum = (arr, k = 'amount') => arr.reduce((s, a) => s + a[k], 0);
export function view(db, now = today()) {
  const ts = Object.groupBy(db.terms, (t) => t.member),
    ps = Object.groupBy(db.payments, (p) => p.term);
  return db.members.map((m) => {
    const terms = (ts[m.id] || [])
      .map((t) => ({ ...t, due: t.fee - sum(ps[t.id] || []) }))
      .sort((a, b) => b.end.localeCompare(a.end));
    const t = terms[0],
      end = t.end,
      days = Math.round((Date.parse(end) - Date.parse(now)) / 86400000);
    const status = m.archived
      ? 'Archived'
      : days <= 0
        ? 'Expired'
        : terms.some((x) => x.start <= now && x.end > now)
          ? 'Active'
          : 'Upcoming';
    return { ...m, t, terms, end, days, status, due: sum(terms, 'due') };
  });
}
export function details(f) {
  const name = String(f.name || '').trim();
  check(name.length >= 2 && name.length <= 70, 'Name must be 2–70 characters.');
  return { name, phone: phone(f.phone), consent: !!f.consent };
}
export function planData(f) {
  let name = f.name.trim(),
    months = Number(f.months),
    fee = paise(f.fee);
  check(
    name &&
      name.length <= 40 &&
      Number.isInteger(months) &&
      months > 0 &&
      months <= 60 &&
      fee > 0,
    'Check plan, fee and duration.',
  );
  return { name, months, fee };
}
export function pay(db, term, amount, method, day = today()) {
  check(
    ['Cash', 'UPI'].includes(method) &&
      amount > 0 &&
      amount <= term.fee - sum(db.payments.filter((p) => p.term === term.id)),
    'Payment must be positive and no more than the balance.',
  );
  check(validDay(day) <= today(), 'Payment cannot be in the future.');
  const p = {
    id: id(),
    member: term.member,
    term: term.id,
    day,
    amount,
    method,
  };
  db.payments.push(p);
  return p;
}
export function enroll(db, f, { renew, request, importing = false } = {}) {
  const plan = db.plans.find((p) => p.id === f.plan && !p.archived);
  check(plan, 'Select an available plan.');
  let start = validDay(f.start),
    amount = paise(f.amount || '0'),
    member;
  if (renew) {
    check(amount > 0, 'Verify a payment before renewing.');
    const old = view(db).find((m) => m.id === renew);
    check(
      old && !old.archived && !old.due,
      'Clear earlier dues before renewing.',
    );
    check(old.end <= start, 'Renewal overlaps the previous term.');
    member = renew;
  } else {
    const m = details(f);
    check(
      !db.members.some((x) => x.phone === m.phone),
      'Phone already exists. Open the existing member instead.',
    );
    member = id();
    db.members.push({
      ...m,
      id: member,
      number: Math.max(1000, ...db.members.map((m) => m.number)) + 1,
      archived: false,
    });
  }
  if (request) {
    let r = db.requests.find((r) => r.id === request && r.state === 'Pending');
    check(
      r && r.phone === phone(f.phone) && amount > 0,
      'Confirm a payment to approve this request.',
    );
    r.state = 'Approved';
  }
  const term = {
    id: id(),
    member,
    plan: plan.id,
    label: plan.name,
    fee: plan.fee,
    start,
    end: expiry(start, plan.months),
    renewal: !!renew,
  };
  check(term.end.startsWith('20'), 'Date out of range.');
  db.terms.push(term);
  if (amount) pay(db, term, amount, f.method, importing ? f.paidOn : today());
  return member;
}
export function register(db, f) {
  const info = details(f);
  check(
    db.plans.some((p) => p.id === f.plan && !p.archived),
    'Select an available plan.',
  );
  check(
    !db.requests.some((x) => x.phone === info.phone && x.state === 'Pending'),
    'Already pending.',
  );
  db.requests.push({
    id: id(),
    ...info,
    start: validDay(f.start),
    plan: f.plan,
    state: 'Pending',
  });
}
export const blank = () => ({
  settings: { name: 'My gym', slug: '', upi: '', qr: '' },
  members: [],
  requests: [],
  plans: [],
  terms: [],
  payments: [],
  logs: [],
  version: 0,
});
export function sample() {
  const db = blank(),
    now = today();
  db.settings = {
    name: 'Forge Fitness',
    slug: 'forge-fitness',
    upi: '',
    qr: '',
  };
  db.plans = [
    ['Monthly', 1, 1200],
    ['Quarterly', 3, 3200],
    ['Half-yearly', 6, 5800],
    ['Annual', 12, 10000],
  ].map(([name, months, fee]) => ({
    id: id(),
    name,
    months,
    fee: fee * 100,
    archived: false,
  }));
  const first =
    'Aditi Rohan Sneha Aarav Neha Sahil Meera Isha Arjun Ananya Om Nisha Kabir Riya Vivek Priya Tanvi Dev Shreya Kunal Arya Aniket Sakshi Nikhil Ishaan Shruti Sanjay Tara Parth Pooja Akash Maya'.split(
      ' ',
    );
  const last =
    'Patil Deshmukh Sharma Joshi Shah Pawar More Verma Kulkarni Jadhav Kale Rao Singh Shinde Jain Gupta'.split(
      ' ',
    );
  for (let i = 0; i < 96; i++) {
    let plan = db.plans[[0, 1, 0, 1, 2, 0, 3, 0, 1, 2][i % 10]],
      start = date(now, -((i * 13) % (plan.months * 28)));
    if (i < 12)
      start = date(
        now,
        [-30, -89, -29, -88, -177, -26, -360, -24, -86, -179, -28, -85][i],
      );
    if (i >= 84) start = date(now, -(plan.months * 31 + i - 82));
    if (i === 0) start = now.slice(0, 7) + '-01';
    enroll(
      db,
      {
        name: first[i % 32] + ' ' + last[(i + Math.floor(i / 32) * 5) % 16],
        phone: String(9000000000 + i),
        consent: i % 9 !== 8,
        plan: plan.id,
        start,
        amount: (plan.fee - (i % 7 === 1 ? 50000 : 0)) / 100,
        method: i % 3 ? 'UPI' : 'Cash',
        paidOn: start,
      },
      { importing: true },
    );
    if (i % 4 === 1) {
      const t = db.terms.at(-1);
      const prev = {
        ...t,
        id: id(),
        start: date(start, -30),
        end: start,
        label: 'Monthly',
        plan: db.plans[0].id,
        fee: 120000,
      };
      t.renewal = true;
      db.terms.push(prev);
      pay(db, prev, prev.fee, 'UPI', prev.start);
    }
  }
  for (let i = 0; i < 2; i++)
    register(db, {
      name: ['Anjali Roy', 'Yash Patil'][i],
      phone: String(9000000300 + i),
      start: now,
      consent: true,
      plan: db.plans[i].id,
    });
  return db;
}
