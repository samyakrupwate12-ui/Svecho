import { sample, blank, check, details, validDay } from './model.mjs';
const key = 'svecho:gym:sample:v1';
export function demoStore() {
  return {
    demo: true,
    async load() {
      let saved = localStorage.getItem(key);
      let value = saved ? JSON.parse(saved) : sample();
      if (!saved) localStorage.setItem(key, JSON.stringify(value));
      return value;
    },
    async save(db, next) {
      check(
        JSON.parse(localStorage.getItem(key)).version === db.version,
        'Records changed. Refresh before saving.',
      );
      next.version = db.version + 1;
      localStorage.setItem(key, JSON.stringify(next));
      return next;
    },
  };
}
// Supply the signed-in browser client from the host. Never use a privileged key here.
export function gymStore(supabase, gymId) {
  async function rpc(fn, args) {
    let { data, error } = await supabase.rpc(fn, args);
    if (error) throw Error(error.message);
    return data;
  }
  return {
    async load() {
      const data = await rpc('gym_read', { g: gymId });
      check(data, 'Please sign in again.');
      return data;
    },
    async save(db, next) {
      let delta = {};
      for (let key of Object.keys(blank())) {
        if (key === 'settings') {
          if (JSON.stringify(db.settings) !== JSON.stringify(next.settings))
            delta.settings = next.settings;
        } else if (Array.isArray(db[key])) {
          let prev = new Map(
            db[key].map((row) => [row.id, JSON.stringify(row)]),
          );
          delta[key] = next[key].filter(
            (row) => JSON.stringify(row) !== prev.get(row.id),
          );
        }
      }
      next.version = await rpc('gym_change', {
        g: gymId,
        expected: db.version,
        changes: delta,
      });
      return next;
    },
  };
}
export function publicStore(supabase, slug) {
  return {
    async load() {
      const { data, error } = await supabase.rpc('gym_public', {
        handle: slug,
      });
      if (error || !data)
        throw Error('Registration unavailable. Please contact the front desk.');
      return data;
    },
    async submit(f) {
      const { error } = await supabase.rpc('gym_request', {
        handle: slug,
        info: { ...details(f), plan: f.plan, start: validDay(f.start) },
      });
      if (error)
        throw Error('Could not register. Please check with the front desk.');
    },
  };
}
