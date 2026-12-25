'use client';
/* QR images are local PNG/JPEG data URLs. They never need the Next image service. */
/* eslint-disable @next/next/no-img-element */
import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Users,
  Wallet,
  ListChecks,
  Settings,
  ChartNoAxesCombined,
  QrCode,
  ArrowUpRight,
  Plus,
  X,
  ArrowRight,
  ChevronRight,
  Search,
  Download,
  Upload,
  Menu,
  Clock3,
  CalendarDays,
  CreditCard,
  IndianRupee,
  MessageCircle,
  Dumbbell,
  FileText,
  RotateCcw,
  Check,
  BellRing,
  ArrowLeft,
  ReceiptText,
  Banknote,
  Pencil,
  CalendarClock,
  RefreshCw,
} from 'lucide-react';
import QRCode from 'qrcode';
import {
  today,
  date,
  expiry,
  show,
  money,
  view,
  sum,
  id,
  check,
  paise,
  planData,
  enroll,
  register,
  details,
  pay,
  sample,
} from './model.mjs';
import { excel, template, parse, importRows, csv } from './files.mjs';
import './style.css';

const nav = [
  ['Overview', LayoutDashboard],
  ['Members', Users],
  ['Registrations', QrCode],
  ['Plans', ListChecks],
  ['Payments', Wallet],
  ['Reminders', BellRing],
  ['Reports', ChartNoAxesCombined],
  ['Settings', Settings],
];
const form = (e) => Object.fromEntries(new FormData(e.currentTarget));

const get = (lst, k) => lst.find((x) => x.id === k);
const latest = (list) =>
  [...list].reverse().sort((a, b) => b.day.localeCompare(a.day));
function Brand() {
  return (
    <div className="brand">
      svecho
      <svg width="22" height="22" viewBox="0 0 22 22">
        <path
          stroke="#98cf36"
          strokeWidth="3"
          strokeLinecap="round"
          d="M4 3v5m5 2 4-6m0 11 6-2"
        />
      </svg>
    </div>
  );
}
function Who({ m, sub }) {
  return (
    <div className="row who">
      <span className={'face f' + (m.number % 5 || 0)}>
        {m.name
          .trim()
          .split(/\s+/)
          .slice(0, 2)
          .map((a) => a[0])
          .join('')
          .toUpperCase()}
      </span>
      <div>
        <strong>{m.name}</strong>
        <small>{sub || '#' + m.number + ' · ' + m.phone}</small>
      </div>
    </div>
  );
}
function Empty({ children }) {
  return <div className="empty">{children}</div>;
}
function Field({ label, children, ...props }) {
  return (
    <label>
      {label}
      {children || <input required {...props} />}
    </label>
  );
}
function Select({ label, name, values, value, change, initial }) {
  return (
    <Field label={label}>
      <select
        required
        name={name}
        value={value}
        defaultValue={initial}
        onChange={(e) => change?.(e.target.value)}
      >
        {values.map((x) =>
          Array.isArray(x) ? (
            <option key={x[0]} value={x[0]}>
              {x[1]}
            </option>
          ) : (
            <option key={x}>{x}</option>
          ),
        )}
      </select>
    </Field>
  );
}
function Submit({ children, busy }) {
  return (
    <button type="submit" className="primary wide" disabled={busy}>
      {busy ? 'Saving…' : children}
    </button>
  );
}
function MemberFields({ m = {}, locked }) {
  return (
    <>
      <Field
        label="Full name"
        name="name"
        minLength="2"
        maxLength="70"
        defaultValue={m.name}
      />
      <Field
        label="WhatsApp number (+91)"
        name="phone"
        type="tel"
        readOnly={locked}
        defaultValue={m.phone}
        placeholder="10-digit mobile number"
      />
      <label className="tick">
        <input type="checkbox" name="consent" defaultChecked={m.consent} />
        WhatsApp membership and payment updates are authorised. Opt out any time
        through the front desk.
      </label>
    </>
  );
}
const options = (plans) =>
  plans
    .filter((p) => !p.archived)
    .map((p) => [p.id, p.name + ' · ' + money(p.fee)]);
function Join({ db, send, busy }) {
  const [done, set] = useState(false);
  if (done)
    return (
      <Empty>
        Request received. The gym will confirm your payment and start date.
      </Empty>
    );
  if (!options(db.plans).length)
    return <Empty>Registration is closed. Contact the gym.</Empty>;
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        if (await send(form(e))) set(true);
      }}
    >
      <MemberFields />
      <Select label="Membership plan" name="plan" values={options(db.plans)} />
      <Field
        label="Preferred start"
        name="start"
        type="date"
        max={date(today(), 366)}
        min={today()}
        defaultValue={today()}
      />
      <small>
        We use your details to manage your membership and fees. Ask the gym to
        change your contact preferences.
      </small>
      <Submit busy={busy}>Request membership</Submit>
    </form>
  );
}
export function JoinPage({ store }) {
  const [db, set] = useState(),
    [error, err] = useState(''),
    [busy, wait] = useState(false);
  useEffect(() => {
    store
      .load()
      .then(set)
      .catch((e) => err(e.message));
  }, [store]);
  return (
    <div className="sg join">
      <section>
        <Brand />
        {db && (
          <>
            <h2>Join {db.settings.name}</h2>
            <Join
              db={db}
              busy={busy}
              send={async (f) => {
                try {
                  wait(true);
                  err('');
                  await store.submit(f);
                  return true;
                } catch (e) {
                  err(e.message);
                } finally {
                  wait(false);
                }
              }}
            />
          </>
        )}
        {error && <p role="alert">{error}</p>}
      </section>
    </div>
  );
}
function Editor({ db, renew, request, busy, submit }) {
  const plans = options(db.plans),
    [plan, choose] = useState(
      plans.find(([k]) => k === (request?.plan || renew?.t.plan))?.[0] ||
        plans[0]?.[0],
    );
  const min = renew && renew.end > today() ? renew.end : today();
  const [start, set] = useState(request?.start || min);
  if (!plans.length)
    return <Empty>Create an active plan in Plans first.</Empty>;
  const p = get(db.plans, plan);
  return (
    <form onSubmit={submit}>
      {renew ? (
        <Who m={renew} />
      ) : (
        <MemberFields m={request || {}} locked={!!request} />
      )}
      <Select
        name="plan"
        label="Plan"
        values={plans}
        value={plan}
        change={choose}
      />
      <div className="two">
        <Field
          type="date"
          label="Start date"
          name="start"
          min={renew ? min : undefined}
          max="2094-12-31"
          value={start}
          onChange={(e) => set(e.target.value)}
        />
        <Field
          label="Expiry date"
          disabled
          value={
            start && start.length === 10 && start.slice(0, 2) === '20'
              ? show(expiry(start, p.months), true)
              : '—'
          }
        />
      </div>
      <div className="two">
        <Field
          label="Received today (₹)"
          name="amount"
          type="number"
          step="0.01"
          min={request || renew ? '0.01' : 0}
          max={p.fee / 100}
          defaultValue="0"
        />
        <Select name="method" label="Payment mode" values={['Cash', 'UPI']} />
      </div>
      <small>
        Fee {money(p.fee)} · Only enter money you have verified. The expiry date
        is the first day without access.
      </small>
      <Submit busy={busy}>
        {renew
          ? 'Confirm renewal'
          : request
            ? 'Approve & activate'
            : 'Add member'}
      </Submit>
    </form>
  );
}
function Chart({ payments }) {
  const [period, set] = useState('6 months'),
    [hover, h] = useState(null);
  let now = today(),
    monthly = period === '6 months';
  const points = Array.from({ length: monthly ? 6 : 7 }, (_, i) => {
    let day = date(now.slice(0, 7) + '-01');
    if (monthly) {
      let dt = new Date(day);
      dt.setUTCMonth(dt.getUTCMonth() + i - 5);
      day = dt.toISOString().slice(0, 7);
    } else day = date(now, i - 6);
    let items = payments.filter((p) => p.day.startsWith(day));
    return {
      day,
      amount: sum(items),
      name: monthly
        ? show(day + '-01')
            .split(' ')
            .pop()
        : show(day),
    };
  });
  let max = Math.max(...points.map((a) => a.amount), 400),
    unit = Math.pow(10, Math.floor(Math.log10(max / 4))),
    step = Math.ceil(max / 4 / unit) * unit,
    ceiling = step * 4;
  const y = (v) => 180 - (165 * v) / ceiling,
    x = (i) => 20 + (445 * i) / (points.length - 1);
  let path = 'M' + points.map((p, i) => x(i) + ',' + y(p.amount)).join(' L');
  return (
    <section className="chart">
      <div className="split">
        <h3>Collections</h3>
        <select
          aria-label="Chart period"
          value={period}
          onChange={(e) => {
            h(null);
            set(e.target.value);
          }}
        >
          <option>6 months</option>
          <option>7 days</option>
        </select>
      </div>
      <div className="sum">
        {money(hover === null ? sum(points) : points[hover]?.amount || 0)}
        <span>{hover === null ? 'Total collected' : points[hover]?.name}</span>
      </div>
      <div className="plot">
        <div className="axis">
          {[4, 3, 2, 1, 0].map((i) => (
            <span key={i}>
              {step * i >= 100000
                ? '₹' + (step * i) / 100000 + 'k'
                : money(step * i)}
            </span>
          ))}
        </div>
        <svg
          viewBox="0 0 485 198"
          preserveAspectRatio="none"
          onMouseLeave={() => h(null)}
        >
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop stopColor="#91c924" stopOpacity=".25" />
              <stop offset="100%" stopColor="#91c924" stopOpacity=".015" />
            </linearGradient>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={'M0 ' + y(i * step) + 'h485'}
              stroke="#dde3ef"
              strokeDasharray="4 4"
            />
          ))}
          <path d={path + ' L465,180 L20,180 Z'} fill="url(#area)" />
          <path
            d={path}
            fill="none"
            stroke="#669b0a"
            strokeLinejoin="round"
            strokeWidth="3"
            vectorEffect="non-scaling-stroke"
          />
          {points.map((p, i) => (
            <g key={p.day}>
              <circle
                cx={x(i)}
                cy={y(p.amount)}
                r={hover === i ? 7 : 5}
                stroke="#669b0a"
                fill="white"
                strokeWidth="3"
              />
              <rect
                x={x(i) - 32}
                y="0"
                width="64"
                height="191"
                fill="transparent"
                onPointerEnter={() => h(i)}
                onClick={() => h(i)}
              />
            </g>
          ))}
        </svg>
        <div className="ticks">
          {points.map((p) => (
            <span key={p.day}>{p.name}</span>
          ))}
        </div>
      </div>
    </section>
  );
}
function Receipt({ p, m, db }) {
  let t = get(db.terms, p.term);
  return (
    <>
      <div className="paper">
        <Brand />
        <h2>{db.settings.name}</h2>
        <p>Payment receipt · {show(p.day, true)}</p>
        <small>Ref. {p.id}</small>
        <hr />
        <Who m={m} />
        <p>
          {t.label} · {show(t.start, true)} – {show(t.end, true)} (expiry)
        </p>
        <div className="split">
          <span>Received by {p.method}</span>
          <h2>{money(p.amount)}</h2>
        </div>
        <small>Recorded by the gym • INR</small>
      </div>
      <button className="primary wide" onClick={() => window.print()}>
        <Download />
        Print / Save PDF
      </button>
    </>
  );
}
function status(m) {
  return <span className={'badge ' + m.status}>{m.status}</span>;
}
const dueLabel = (m) =>
  m.days === 0
    ? 'Today'
    : m.days === 1
      ? 'Tomorrow'
      : m.days < 0
        ? Math.abs(m.days) + 'd overdue'
        : 'In ' + m.days + ' days';
const msgTypes = [
  'Welcome',
  'Expiry reminder',
  'Expires today',
  'Expired',
  'Payment received',
  'Outstanding balance',
];
function Message({ db, m, payment, record, busy, demo }) {
  const [kind, set] = useState(
    payment
      ? msgTypes[4]
      : m.t.start === today()
        ? msgTypes[0]
        : m.days === 0
          ? msgTypes[2]
          : m.days < 0
            ? msgTypes[3]
            : m.days <= 7
              ? msgTypes[1]
              : m.due
                ? msgTypes[5]
                : msgTypes[0],
  );
  const p = payment || latest(db.payments.filter((x) => x.member === m.id))[0];
  let start = 'Hi ' + m.name + ', ',
    gym = db.settings.name,
    expiryDay = show(m.end, true);
  const texts = [
    'welcome to ' +
      gym +
      '! Your ' +
      m.t.label +
      ' membership starts on ' +
      show(m.t.start, true) +
      '.',
    'your ' + gym + ' membership expires on ' + expiryDay + '.',
    'your ' + gym + ' membership expires today.',
    'your ' + gym + ' membership expired on ' + expiryDay + '.',
    'we received ' +
      money(p?.amount || 0) +
      ' at ' +
      gym +
      ' on ' +
      (p ? show(p.day, true) : '') +
      '. Thank you!',
    'your outstanding balance at ' + gym + ' is ' + money(m.due) + '.',
  ];
  const text =
    start +
    texts[msgTypes.indexOf(kind)] +
    (m.due && db.settings.upi && [1, 2, 3, 5].includes(msgTypes.indexOf(kind))
      ? ' Gym UPI ID: ' + db.settings.upi
      : '') +
    ' Reply STOP to opt out.';
  return (
    <div className="stack">
      <Who m={m} />
      <Select
        label="Message"
        values={msgTypes.filter(
          (v, i) =>
            [true, m.days > 0, m.days === 0, m.days < 0, !!p, m.due > 0][i],
        )}
        value={kind}
        change={set}
      />
      <p className="note">{text}</p>
      {!m.consent ? (
        <small>
          WhatsApp consent is missing. Collect permission before contacting this
          member.
        </small>
      ) : demo ? (
        <small>
          Demo only. WhatsApp sending is disabled for sample contacts.
        </small>
      ) : (
        <a
          className="btn primary"
          target="_blank"
          rel="noopener noreferrer"
          href={
            'https://wa.me/91' + m.phone + '?text=' + encodeURIComponent(text)
          }
        >
          Open WhatsApp draft <ArrowUpRight />
        </a>
      )}
      <button disabled={!m.consent || busy} onClick={() => record(kind)}>
        {demo ? 'Simulate sent message' : 'I sent this · Log reminder'}
      </button>
    </div>
  );
}
function Code({ url, demo }) {
  const [src, set] = useState('');
  useEffect(() => {
    if (!demo) QRCode.toDataURL(url, { width: 600, margin: 3 }).then(set);
  }, [url, demo]);
  return (
    <div className="stack center">
      {demo ? (
        <p className="note">
          The registration preview works in this browser. A scannable QR is
          available on a connected gym account.
        </p>
      ) : (
        src && (
          <>
            <img alt="Gym registration QR" className="qr" src={src} />
            <a href={url} target="_blank" rel="noopener noreferrer">
              {url}
            </a>
            <a className="btn primary" download="join-gym.png" href={src}>
              <Download />
              Download QR
            </a>
          </>
        )
      )}
    </div>
  );
}
function Reports({ db, all, run }) {
  let [range, set] = useState('Month'),
    [day, on] = useState(today());
  let prefix = day.slice(0, range === 'Day' ? 10 : range === 'Year' ? 4 : 7);
  let ps = latest(db.payments.filter((p) => p.day.startsWith(prefix))),
    terms = db.terms.filter((t) => t.start.startsWith(prefix));
  let unpaid = all.filter((m) => m.due),
    expired = all.filter((m) => m.status === 'Expired');
  let data = () =>
    excel('gym-report-' + prefix, {
      Collections: [
        ['Date', 'Member ID', 'Name', 'Method', 'Paid INR', 'Reference'],
        ...ps.map((p) => [
          p.day,
          get(all, p.member).number,
          get(all, p.member).name,
          p.method,
          p.amount / 100,
          p.id,
        ]),
      ],
      Memberships: [
        ['Start', 'Expiry', 'Member', 'Plan', 'Type', 'Fee INR'],
        ...terms.map((t) => [
          t.start,
          t.end,
          get(all, t.member).name,
          t.label,
          t.renewal ? 'Renewal' : 'New',
          t.fee / 100,
        ]),
      ],
      'Current dues': [
        ['ID', 'Member', 'Balance INR'],
        ...unpaid.map((m) => [m.number, m.name, m.due / 100]),
      ],
      'Expired now': [
        ['ID', 'Name', 'Expiry'],
        ...expired.map((m) => [m.number, m.name, m.end]),
      ],
    });
  return (
    <section className="stack">
      <div className="tools">
        <Select
          label="View by"
          values={['Day', 'Month', 'Year']}
          value={range}
          change={set}
        />
        <Field
          label="Date in period"
          type="date"
          value={day}
          onChange={(e) => on(e.target.value || today())}
        />
        <button className="primary" onClick={() => run(data)}>
          <Download />
          Excel report
        </button>
      </div>
      <h3>
        {prefix} · {ps.length} payments
      </h3>
      {[
        ['Total collected', money(sum(ps))],
        ['Cash', money(sum(ps.filter((p) => p.method === 'Cash')))],
        ['UPI', money(sum(ps.filter((p) => p.method === 'UPI')))],
        ['New admissions', terms.filter((t) => !t.renewal).length],
        ['Renewals', terms.filter((t) => t.renewal).length],
        ['Outstanding today', money(sum(unpaid, 'due'))],
        ['Expired today and earlier', expired.length],
      ].map(([a, b]) => (
        <div className="line" key={a}>
          {a}
          <strong>{b}</strong>
        </div>
      ))}
    </section>
  );
}
function Modal({ title, close, error, children }) {
  const box = useRef(null);
  useEffect(() => {
    const el = box.current;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog ref={box} onCancel={close}>
      <div className="split">
        <h2>{title}</h2>
        <button className="icon" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
      {error && <p role="alert">{error}</p>}
    </dialog>
  );
}
function Ledger({ list, all, open }) {
  return !list.length ? (
    <Empty>No payments recorded yet.</Empty>
  ) : (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {['Member', 'Date', 'Method', 'Amount', 'Receipt'].map((x) => (
              <th key={x}>{x}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {list.map((p) => {
            const m = get(all, p.member);
            return (
              <tr key={p.id}>
                <td>
                  <Who m={m} sub={'#' + m.number} />
                </td>
                <td>{show(p.day, true)}</td>
                <td>
                  <span className="row">
                    {p.method === 'UPI' ? <CreditCard /> : <Banknote />}
                    {p.method}
                  </span>
                </td>
                <td>
                  <strong>{money(p.amount)}</strong>
                </td>
                <td>
                  <button
                    aria-label={'Receipt for ' + m.name}
                    className="icon"
                    onClick={() => open('Payment receipt', m, p)}
                  >
                    <ReceiptText />
                  </button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
function RegistrationForm({ db, save, busy }) {
  return (
    <Join
      db={db}
      busy={busy}
      send={(f) => save((x) => register(x, f), 'Request added')}
    />
  );
}
export default function GymApp({ store }) {
  const [db, setDB] = useState(),
    [page, setPage] = useState('Overview'),
    [menu, toggle] = useState(false),
    [modal, showBox] = useState(null),
    [error, err] = useState(''),
    [busy, wait] = useState(false),
    [filter, select] = useState('All'),
    [query, search] = useState(''),
    [note, say] = useState(''),
    [now, setNow] = useState(null),
    [limit, more] = useState(40);
  const timer = useRef(),
    lock = useRef(false);
  useEffect(() => {
    let active = true;
    store
      .load()
      .then((d) => {
        if (active) {
          setNow(today());
          setDB(d);
        }
      })
      .catch((e) => err(e.message));
    const t = setInterval(() => setNow(today()), 30000);
    return () => {
      active = false;
      clearInterval(t);
      clearTimeout(timer.current);
    };
  }, [store]);
  const open = (title, m, p) => {
    err('');
    showBox(title ? { title, m, p } : null);
  };
  const go = (p, f = 'All') => {
    setPage(p);
    select(f);
    more(40);
    search('');
    toggle(false);
    open();
    window.scrollTo(0, 0);
  };
  async function run(fn) {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    err('');
    try {
      await fn();
      return true;
    } catch (e) {
      err(e.message || 'Could not complete this action.');
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const save = (change, msg, after) =>
    run(async () => {
      let next = structuredClone(db);
      let result = await change(next);
      next = await store.save(db, next);
      setDB(next);
      open();
      say(msg);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => say(''), 2500);
      after?.(result, next);
    });
  const action = (e, fn) => {
    e.preventDefault();
    fn(form(e));
  };
  if (!db)
    return (
      <div className="sg join">
        <section>
          <Brand />
          <p>{error || 'Opening your gym…'}</p>
          {error && <button onClick={() => location.reload()}>Retry</button>}
        </section>
      </div>
    );
  const { plans, requests, payments, settings } = db,
    demo = store.demo;
  const all = view(db, now),
    current = all.filter((m) => !m.archived),
    active = current.filter((m) => m.status === 'Active'),
    pending = requests.filter((r) => r.state === 'Pending'),
    expired = current.filter((m) => m.status === 'Expired');
  const soon = active
    .filter((m) => m.days <= 7)
    .sort((a, b) => a.days - b.days);
  const ledger = latest(payments),
    month = ledger.filter((p) => p.day.startsWith(now.slice(0, 7)));
  const { title, m, p } = modal || {};
  const link = (p, txt = 'View all', f) => (
    <button className="plain" onClick={() => go(p, f)}>
      {txt}
      <ArrowRight />
    </button>
  );
  const add = () =>
    options(plans).length ? open('Add member') : open('Create plan');
  const match = (m) =>
    [m.name, m.phone, String(m.number)].some((v) =>
      v.toLowerCase().includes(query.toLowerCase().trim()),
    );
  const filtered = all.filter(
    (m) =>
      match(m) &&
      (filter === 'All'
        ? !m.archived
        : filter === 'Expiring'
          ? soon.includes(m)
          : filter === 'Dues'
            ? m.due > 0
            : m.status === filter),
  );
  const renderLedger = ledger.filter((p) => match(get(all, p.member)));
  const notify = current
    .filter((x) => x.days <= 3 || x.due || x.t.start === now)
    .sort((a, b) => b.end.localeCompare(a.end));
  const memberRows = page === 'Reminders' ? notify.filter(match) : filtered;
  const searchBox = (
    <div className="search">
      <Search />
      <input
        value={query}
        placeholder="Search name, ID or phone"
        onChange={(e) => {
          search(e.target.value);
          more(40);
        }}
      />
    </div>
  );
  const info = (member, db) => open('Member details', get(view(db), member));
  const upcoming = month.filter((p) => p.method === 'UPI');
  const metrics = [
    [
      Users,
      'Total members',
      current.length,
      active.length + ' active',
      'Members',
      'All',
    ],
    [
      CalendarClock,
      'Expiring soon',
      soon.length,
      'Next 7 days',
      'Members',
      'Expiring',
    ],
    [IndianRupee, 'Collected', money(sum(month)), 'This month', 'Reports'],
    [
      Wallet,
      'Outstanding',
      money(sum(all, 'due')),
      all.filter((m) => m.due).length + ' members with dues',
      'Members',
      'Dues',
    ],
  ];
  const columns = [
    'ID',
    'Name',
    'Phone',
    'Latest plan',
    'Start',
    'Expiry',
    'Status',
    'Outstanding INR',
    'Consent',
  ];
  const rows = filtered.map((x) => [
    x.number,
    x.name,
    x.phone,
    x.t.label,
    x.t.start,
    x.end,
    x.status,
    x.due / 100,
    x.consent ? 'Yes' : 'No',
  ]);
  return (
    <div className="sg shell">
      {menu && (
        <button
          className="shade"
          onClick={() => toggle(false)}
          aria-label="Close menu"
        />
      )}
      <aside className={menu ? 'opened' : ''}>
        <Brand />
        <div className="studio row">
          <span>
            <Dumbbell />
          </span>
          <div>
            <strong>{settings.name}</strong>
            <small>Gym workspace</small>
          </div>
        </div>
        <nav>
          {nav.map(([label, Icon]) => (
            <button
              key={label}
              className={label === page ? 'selected' : ''}
              onClick={() => go(label)}
            >
              <Icon />
              {label}
              {label === 'Registrations' && pending.length > 0 && (
                <b>{pending.length}</b>
              )}
            </button>
          ))}
        </nav>
        <div className="foot">
          {demo ? (
            <>
              <small>Demo · Use fictional details only</small>
              <button onClick={() => open('Reset demo')}>
                <RotateCcw />
                Reset demo
              </button>
            </>
          ) : (
            <a href="/dashboard">
              <ArrowLeft />
              Review dashboard
            </a>
          )}
        </div>
      </aside>
      <main>
        <header className="split">
          <div className="row">
            <button
              className="icon mobile"
              aria-label="Open menu"
              onClick={() => toggle(true)}
            >
              <Menu />
            </button>
            <span className="crumb">Gym management</span>
            <ChevronRight className="crumb" />
            <strong>{page}</strong>
            {demo && <span className="badge demo">Demo</span>}
          </div>
          <div className="row">
            <span className="row crumb">
              <CalendarDays />
              {show(now, true)}
            </span>
            <button
              aria-label="Refresh records"
              className="icon"
              onClick={() => run(async () => setDB(await store.load()))}
            >
              <RefreshCw />
            </button>
            <span className="owner">{settings.name[0]?.toUpperCase()}</span>
          </div>
        </header>
        <div className="content">
          <div className="heading split">
            <div>
              <h1>{page === 'Overview' ? 'Gym overview' : page}</h1>
              <p>
                {page === 'Overview'
                  ? settings.name +
                    ' · ' +
                    new Date(now).toLocaleDateString('en-IN', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long',
                      timeZone: 'UTC',
                    })
                  : settings.name}
              </p>
            </div>
            <div className="row">
              {['Overview', 'Registrations'].includes(page) && (
                <button onClick={() => open('Registration QR')}>
                  <QrCode />
                  Join QR
                </button>
              )}
              {['Overview', 'Members'].includes(page) && (
                <button className="primary" onClick={add}>
                  <Plus />
                  {options(plans).length ? 'Add member' : 'Create plan'}
                </button>
              )}
              {page === 'Plans' && (
                <button className="primary" onClick={() => open('Create plan')}>
                  <Plus />
                  Create plan
                </button>
              )}
              {page === 'Payments' && (
                <button
                  className="primary"
                  onClick={() => go('Members', 'Dues')}
                >
                  Collect dues <ArrowRight />
                </button>
              )}
            </div>
          </div>
          {note && (
            <div className="toast" role="status">
              <Check />
              {note}
            </div>
          )}
          {error && !modal && <p role="alert">{error}</p>}
          {page === 'Overview' && (
            <>
              {!plans.length && (
                <p className="note">
                  Create your first plan, then add members or share the
                  registration QR.
                </p>
              )}
              <div className="metrics">
                {metrics.map(([Icon, label, value, sub, dest, f], i) => (
                  <button key={label} onClick={() => go(dest, f)}>
                    <div className="split">
                      <span className={'tile i' + i}>
                        <Icon />
                      </span>
                      <ArrowUpRight />
                    </div>
                    <span>{label}</span>
                    <strong>{value}</strong>
                    <small>{sub}</small>
                  </button>
                ))}
              </div>
              <div className="paired">
                <Chart payments={payments} />
                <section>
                  <div className="split">
                    <h3>Upcoming renewals</h3>
                    {link('Members', 'View all', 'Expiring')}
                  </div>
                  {soon.slice(0, 4).map((x) => (
                    <div className="line" key={x.id}>
                      <Who m={x} sub={x.t.label} />
                      <span className="due">{dueLabel(x)}</span>
                      <button
                        className="icon"
                        aria-label={'Message ' + x.name}
                        onClick={() => open('WhatsApp draft', x)}
                      >
                        <MessageCircle />
                      </button>
                    </div>
                  ))}
                  {!soon.length && <Empty>No renewals in the next week.</Empty>}
                  <button
                    className="mini"
                    onClick={() => go('Members', 'Expired')}
                  >
                    <Clock3 />
                    {expired.length} expired memberships <ChevronRight />
                  </button>
                </section>
              </div>
              <section>
                <div className="split">
                  <h3>Recent payments</h3>
                  {link('Payments')}
                </div>
                <Ledger list={ledger.slice(0, 5)} all={all} open={open} />
              </section>
            </>
          )}
          {['Members', 'Reminders'].includes(page) && (
            <>
              <section>
                <div className="tools">
                  {searchBox}
                  {page === 'Members' ? (
                    <>
                      <select
                        aria-label="Filter members"
                        value={filter}
                        onChange={(e) => select(e.target.value)}
                      >
                        {[
                          'All',
                          'Active',
                          'Expiring',
                          'Expired',
                          'Upcoming',
                          'Dues',
                          'Archived',
                        ].map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                      <button onClick={() => open('Import members')}>
                        <Upload />
                        Import
                      </button>
                      <button onClick={() => open('Export members')}>
                        <Download />
                        Export
                      </button>
                    </>
                  ) : (
                    <small>Due within 3 days, expired, new or unpaid</small>
                  )}
                </div>
                <div className="scroll">
                  <table>
                    <thead>
                      <tr>
                        {[
                          'Member',
                          'Plan',
                          'Expiry',
                          'Balance',
                          'Status',
                          'Action',
                        ].map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {memberRows.slice(0, limit).map((x) => (
                        <tr key={x.id}>
                          <td>
                            <button
                              className="whoBtn"
                              onClick={() => open('Member details', x)}
                            >
                              <Who m={x} />
                            </button>
                          </td>
                          <td>{x.t.label}</td>
                          <td>{show(x.end, true)}</td>
                          <td>{money(x.due)}</td>
                          <td>{status(x)}</td>
                          <td>
                            <div className="row">
                              <button
                                className="icon"
                                aria-label={'WhatsApp ' + x.name}
                                onClick={() => open('WhatsApp draft', x)}
                              >
                                <MessageCircle />
                              </button>
                              <button onClick={() => open('Member details', x)}>
                                View
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {!memberRows.length && <Empty>No matching members.</Empty>}
                {memberRows.length > limit && (
                  <button onClick={() => more(limit + 40)}>Show more</button>
                )}
              </section>
              {page === 'Reminders' && (
                <section>
                  <h3>Manually logged messages</h3>
                  {!db.logs.length && <Empty>No reminders logged.</Empty>}
                  {latest(db.logs).map((l) => (
                    <div className="line" key={l.id}>
                      {get(all, l.member).name} · {l.kind}
                      <small>{show(l.day, true)}</small>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
          {page === 'Payments' && (
            <section>
              <div className="tools">
                {searchBox}
                <small>{upcoming.length} UPI payments this month</small>
                {settings.qr && (
                  <button onClick={() => open('Payment QR')}>
                    <QrCode />
                    Payment QR
                  </button>
                )}
              </div>
              <Ledger
                list={renderLedger.slice(0, limit)}
                all={all}
                open={open}
              />
              {limit < renderLedger.length && (
                <button onClick={() => more(limit + 40)}>Show more</button>
              )}
            </section>
          )}
          {page === 'Reports' && <Reports db={db} all={all} run={run} />}
          {page === 'Plans' && (
            <section>
              <h3>Membership plans</h3>
              {!plans.length && (
                <Empty>Create a plan to start enrolling members.</Empty>
              )}
              {plans.map((x) => (
                <div key={x.id} className="line">
                  <div>
                    <strong>
                      {x.name} {x.archived ? '(archived)' : ''}
                    </strong>
                    <small>
                      {x.months} months · {money(x.fee)}
                    </small>
                  </div>
                  <button onClick={() => open('Edit plan', x)}>
                    <Pencil />
                    Edit
                  </button>
                </div>
              ))}
            </section>
          )}
          {page === 'Registrations' && (
            <section>
              <div className="split">
                <h3>Awaiting approval ({pending.length})</h3>
                {demo && (
                  <button onClick={() => open('Join preview')}>
                    Test form
                  </button>
                )}
              </div>
              {!pending.length && <Empty>No pending registrations.</Empty>}
              {pending.map((x) => (
                <div key={x.id} className="line wrap">
                  <Who m={x} sub={x.phone} />
                  <small>
                    {get(plans, x.plan)?.name} · {show(x.start, true)}
                  </small>
                  <div className="row">
                    <button onClick={() => open('Decline registration', x)}>
                      Decline
                    </button>
                    <button
                      className="primary"
                      onClick={() => open('Approve member', x)}
                    >
                      Review
                    </button>
                  </div>
                </div>
              ))}
            </section>
          )}
          {page === 'Settings' && (
            <section>
              <h3>Gym settings</h3>
              <p>
                {settings.name} · /join/{settings.slug}
              </p>
              <form
                onSubmit={(e) =>
                  action(e, (f) =>
                    save(async (x) => {
                      let qr = f.clear ? '' : settings.qr;
                      if (f.qr?.size) {
                        check(
                          f.qr.size <= 300000 &&
                            ['image/png', 'image/jpeg'].includes(f.qr.type),
                          'Upload a JPG or PNG under 300 KB.',
                        );
                        qr = await new Promise((res, rej) => {
                          let r = new FileReader();
                          r.onload = () => res(r.result);
                          r.onerror = rej;
                          r.readAsDataURL(f.qr);
                        });
                      }
                      x.settings = { ...settings, upi: f.upi.trim(), qr };
                    }, 'Gym settings saved'),
                  )
                }
              >
                <Field
                  label="Gym UPI ID (optional)"
                  name="upi"
                  maxLength="100"
                  required={false}
                  defaultValue={settings.upi}
                  pattern="[a-zA-Z0-9.\-_]+@[a-zA-Z0-9.]+"
                />
                <Field
                  label="Upload payment QR · PNG or JPG, up to 300 KB"
                  name="qr"
                  required={false}
                  type="file"
                  accept="image/png,image/jpeg"
                />
                {settings.qr && (
                  <>
                    <img
                      className="qr"
                      src={settings.qr}
                      alt="Current payment QR"
                    />
                    <label className="tick">
                      <input type="checkbox" name="clear" />
                      Remove QR
                    </label>
                  </>
                )}
                <Submit busy={busy}>Save settings</Submit>
              </form>
            </section>
          )}
        </div>
      </main>
      {title && (
        <Modal key={title} title={title} close={() => open()} error={error}>
          {title === 'Registration QR' && (
            <>
              <Code
                url={location.origin + '/join/' + settings.slug}
                demo={demo}
              />
              {demo && (
                <button className="wide" onClick={() => open('Join preview')}>
                  Try registration form
                </button>
              )}
            </>
          )}
          {title === 'Join preview' && (
            <RegistrationForm db={db} busy={busy} save={save} />
          )}
          {title === 'Reset demo' && (
            <button
              className="wide"
              onClick={() =>
                save(
                  (x) => Object.assign(x, sample()),
                  'Sample data restored',
                  () => go('Overview'),
                )
              }
            >
              Discard local changes and restore samples
            </button>
          )}
          {title === 'Decline registration' && (
            <button
              className="wide"
              onClick={() =>
                save((x) => {
                  get(x.requests, m.id).state = 'Declined';
                }, 'Request declined')
              }
            >
              Decline request from {m.name}
            </button>
          )}
          {title === 'Payment QR' && (
            <img alt="Gym payment QR" className="qr" src={settings.qr} />
          )}
          {title === 'Payment receipt' && (
            <>
              <Receipt m={m} p={p} db={db} />
              <button
                className="wide"
                onClick={() => open('WhatsApp draft', m, p)}
              >
                Payment confirmation
              </button>
            </>
          )}
          {title === 'WhatsApp draft' && (
            <Message
              m={m}
              payment={p}
              demo={demo}
              db={db}
              busy={busy}
              record={(kind) =>
                save((x) => {
                  x.logs.push({ member: m.id, id: id(), day: today(), kind });
                }, 'Message logged')
              }
            />
          )}
          {['Create plan', 'Edit plan'].includes(title) && (
            <form
              onSubmit={(e) =>
                action(e, (f) =>
                  save((x) => {
                    const data = planData(f);
                    check(
                      !x.plans.some(
                        (a) =>
                          a.id !== m?.id &&
                          a.name.toLowerCase() === data.name.toLowerCase(),
                      ),
                      'This plan name already exists.',
                    );
                    if (m)
                      Object.assign(get(x.plans, m.id), data, {
                        archived: !!f.archived,
                      });
                    else x.plans.push({ ...data, id: id(), archived: false });
                  }, 'Plan saved'),
                )
              }
            >
              <Field
                label="Plan name"
                name="name"
                maxLength="40"
                defaultValue={m?.name}
              />
              <Field
                label="Duration (months)"
                type="number"
                name="months"
                min="1"
                max="60"
                defaultValue={m?.months || 1}
              />
              <Field
                label="Fee (₹)"
                type="number"
                min="0.01"
                step="0.01"
                name="fee"
                defaultValue={m ? m.fee / 100 : ''}
              />
              {m && (
                <label className="tick">
                  <input
                    type="checkbox"
                    name="archived"
                    defaultChecked={m.archived}
                  />
                  Archive for new sign-ups
                </label>
              )}
              <small>Changes apply to future terms only.</small>
              <Submit busy={busy}>Save plan</Submit>
            </form>
          )}
          {['Add member', 'Approve member', 'Renew membership'].includes(
            title,
          ) && (
            <Editor
              db={db}
              busy={busy}
              request={title === 'Approve member' ? m : null}
              renew={title === 'Renew membership' ? m : null}
              submit={(e) =>
                action(e, (f) =>
                  save(
                    (x) =>
                      enroll(x, f, {
                        renew: title === 'Renew membership' ? m.id : null,
                        request: title === 'Approve member' ? m.id : null,
                      }),
                    'Membership saved',
                    info,
                  ),
                )
              }
            />
          )}
          {title === 'Member details' && (
            <div className="stack">
              <div className="split">
                <Who m={m} />
                {status(m)}
              </div>
              <div className="row wrap">
                <button onClick={() => open('Edit member', m)}>Edit</button>
                <button onClick={() => open('WhatsApp draft', m)}>
                  <MessageCircle />
                  WhatsApp
                </button>
                <button
                  onClick={() =>
                    save(
                      (x) => {
                        get(x.members, m.id).archived = !m.archived;
                      },
                      m.archived ? 'Restored' : 'Archived',
                    )
                  }
                >
                  {m.archived ? 'Restore' : 'Archive'}
                </button>
              </div>
              <h3>Membership history</h3>
              {m.terms.map((t) => (
                <div key={t.id} className="line wrap">
                  <div>
                    <strong>
                      {t.label} · {money(t.fee)}
                    </strong>
                    <small>
                      {show(t.start, true)} – {show(t.end, true)}
                    </small>
                  </div>
                  {t.due ? (
                    <button
                      className="primary"
                      onClick={() => open('Record payment', m, t)}
                    >
                      Collect {money(t.due)}
                    </button>
                  ) : (
                    <span className="badge Active">Paid</span>
                  )}
                </div>
              ))}
              {!m.archived && !m.due && (
                <button
                  className="primary"
                  onClick={() => open('Renew membership', m)}
                >
                  Renew membership
                </button>
              )}
              <h3>Payments</h3>
              {!payments.some((x) => x.member === m.id) && (
                <small>No payments yet.</small>
              )}
              {ledger
                .filter((x) => x.member === m.id)
                .map((x) => (
                  <div key={x.id} className="line">
                    <span>
                      {money(x.amount)} · {x.method}
                      <small>{show(x.day, true)}</small>
                    </span>
                    <button onClick={() => open('Payment receipt', m, x)}>
                      <FileText />
                      Receipt
                    </button>
                  </div>
                ))}
            </div>
          )}
          {title === 'Edit member' && (
            <form
              onSubmit={(e) =>
                action(e, (f) =>
                  save(
                    (x) => {
                      let fields = details(f);
                      check(
                        !x.members.some(
                          (y) => y.id !== m.id && fields.phone === y.phone,
                        ),
                        'Phone already registered.',
                      );
                      Object.assign(get(x.members, m.id), fields);
                      return m.id;
                    },
                    'Member saved',
                    info,
                  ),
                )
              }
            >
              <MemberFields m={m} />
              <Submit busy={busy}>Save member</Submit>
            </form>
          )}
          {title === 'Record payment' && (
            <form
              onSubmit={(e) =>
                action(e, (f) =>
                  save(
                    (x) => pay(x, p, paise(f.amount), f.method),
                    'Payment recorded',
                    (result, next) =>
                      open('Payment receipt', get(view(next), m.id), result),
                  ),
                )
              }
            >
              <Who m={m} />
              <Field
                label="Verified amount (₹)"
                name="amount"
                type="number"
                min="0.01"
                step="0.01"
                max={p.due / 100}
                defaultValue={p.due / 100}
              />
              <Select label="Method" name="method" values={['Cash', 'UPI']} />
              {settings.qr && (
                <img className="qr" src={settings.qr} alt="UPI QR" />
              )}
              <label className="tick">
                <input required type="checkbox" />I verified the payment in cash
                or in the gym’s account.
              </label>
              <Submit busy={busy}>Record payment</Submit>
            </form>
          )}
          {title === 'Import members' && (
            <form
              onSubmit={(e) =>
                action(e, (f) =>
                  save(
                    async (x) => importRows(x, await parse(f.file)),
                    'Members imported',
                  ),
                )
              }
            >
              <button type="button" onClick={template}>
                <Download />
                CSV template
              </button>
              <small>
                Use existing plan names, YYYY-MM-DD dates and amounts in rupees.
                PaidOn and Method (Cash or UPI) are required for paid entries.
                Consent is Yes or No. Only import confirmed members. Duplicate
                phones cancel the entire import.
              </small>
              <Field
                label="CSV or Excel · up to 500 records"
                name="file"
                type="file"
                accept=".csv,.xlsx"
              />
              <Submit busy={busy}>Import members</Submit>
            </form>
          )}
          {title === 'Export members' && (
            <div className="stack">
              <small>
                {filtered.length} records in this view. Keep downloaded member
                details private.
              </small>
              <button onClick={() => csv('members', [columns, ...rows])}>
                CSV
              </button>
              <button
                onClick={() =>
                  run(() => excel('members', { Members: [columns, ...rows] }))
                }
              >
                Excel
              </button>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
