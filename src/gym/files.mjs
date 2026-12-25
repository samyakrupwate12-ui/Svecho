import Papa from 'papaparse';
import { check, enroll } from './model.mjs';
const header = [
  'Name',
  'Phone',
  'Plan',
  'Start',
  'Paid',
  'Method',
  'PaidOn',
  'Consent',
];
export function download(name, blob) {
  const url = URL.createObjectURL(blob),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
export function csv(name, rows) {
  download(
    name + '.csv',
    new Blob(['\ufeff', Papa.unparse(rows, { escapeFormulae: true })], {
      type: 'text/csv;charset=utf-8',
    }),
  );
}
export const template = () => csv('gym-import', [header]);
export async function excel(name, tables) {
  const { default: write } = await import('write-excel-file/browser');
  const sheets = Object.entries(tables).map(([sheet, rows]) => ({
    sheet,
    stickyRowsCount: 1,
    columns: rows[0].map((h) => ({ width: h === 'Reference' ? 42 : 22 })),
    data: rows.map((row, i) =>
      i
        ? row
        : row.map((value) => ({
            value,
            fontWeight: 'bold',
            color: '#FFFFFF',
            backgroundColor: '#18221F',
          })),
    ),
  }));
  download(name + '.xlsx', await write(sheets, { worker: false }).toBlob());
}
export async function parse(file) {
  check(file && file.size <= 2000000, 'Choose a CSV or XLSX up to 2 MB.');
  let rows = [];
  if (/\.csv$/i.test(file.name)) {
    const r = Papa.parse(await file.text(), {
      skipEmptyLines: 'greedy',
      delimiter: ',',
    });
    check(!r.errors.length, 'Invalid CSV. Use the import template.');
    rows = r.data;
  } else {
    check(/\.xlsx$/i.test(file.name), 'Choose a CSV or XLSX.');
    const { readSheet } = await import('read-excel-file/browser');
    rows = (await readSheet(file, { worker: false })).map((row) =>
      header.map((_, i) => {
        const v = row[i];
        return v instanceof Date
          ? v.toISOString().slice(0, 10)
          : String(v ?? '');
      }),
    );
  }
  check(
    rows.length >= 2 &&
      rows.length <= 501 &&
      header.every((k, i) => rows[0][i]?.trim() === k),
    'Use the template columns and 1–500 rows.',
  );
  return rows.slice(1);
}
export function importRows(db, rows) {
  rows.forEach((fields, i) => {
    try {
      let [name, phone, plan, start, amount, method, paidOn, consent] =
        fields.map((v) => v.trim());
      check(
        ['yes', 'no', ''].includes((consent || '').toLowerCase()),
        'Consent must be Yes or No.',
      );
      enroll(
        db,
        {
          name,
          phone,
          plan: db.plans.find(
            (p) => !p.archived && p.name.toLowerCase() === plan.toLowerCase(),
          )?.id,
          start,
          amount,
          method,
          paidOn,
          consent: consent?.toLowerCase() === 'yes',
        },
        { importing: true },
      );
    } catch (e) {
      throw Error('Row ' + (i + 2) + ' · ' + e.message);
    }
  });
}
