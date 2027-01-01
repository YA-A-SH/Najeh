import { createContext, useContext, useEffect, useState } from 'react';
const KEY = 'najah:v1';
export const CATEGORIES = ['Worship', 'Study and Work', 'Health and Habits', 'Personal Tasks'];
export const dateKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const fromKey = (k) => new Date(k + 'T12:00:00');

const seed = () => {
  const t = (title, category, extra = {}) => ({ id: crypto.randomUUID(), title, category, repeat: 'daily', from: dateKey(), time: '', notes: '', important: false, demo: true, ...extra });
  return { name: '', mode: 'dark', logs: {}, tasks: [
    ...['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].map((p) => t(p, 'Worship', { prayer: true })),
    t('Quran reading', 'Worship'), t('Quran memorization', 'Worship'),
    t('Study session', 'Study and Work', { time: '09:00' }),
    t('Plan tomorrow', 'Personal Tasks', { time: '21:00' }),
  ] };
};

// A task belongs to a date if it is a one-off on that date, or a daily task active then.
export const tasksOn = (s, k) => s.tasks.filter((t) => t.repeat === 'once' ? t.from === k : t.from <= k && (!t.until || k < t.until));
export const dayStats = (s, k) => {
  const list = tasksOn(s, k);
  const done = list.filter((t) => s.logs[k]?.done?.[t.id]).length;
  // null = nothing recorded, which is different from 0%
  const pct = list.length && (s.logs[k] || k === dateKey()) ? Math.round((done / list.length) * 100) : null;
  return { list, done, total: list.length, pct };
};

const Ctx = createContext();
export const useStore = () => useContext(Ctx);
export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try { const v = JSON.parse(localStorage.getItem(KEY)); if (v?.tasks && v.logs) return v; } catch { /* start fresh */ }
    return seed();
  });
  const [error, setError] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); setError(false); } catch { setError(true); } }, [state]);

  const patch = (p) => setState((s) => ({ ...s, ...p }));
  const log = (k, field, value) => setState((s) => ({ ...s, logs: { ...s.logs, [k]: { ...s.logs[k], [field]: value } } }));
  const logItem = (k, field, id, value) => setState((s) => ({ ...s, logs: { ...s.logs, [k]: { ...s.logs[k], [field]: { ...s.logs[k]?.[field], [id]: value } } } }));
  const saveTask = (task) => setState((s) => ({ ...s, tasks: task.id
    ? s.tasks.map((t) => (t.id === task.id ? { ...task, demo: false } : t))
    : [...s.tasks, { ...task, id: crypto.randomUUID() }] }));
  // Daily tasks are ended rather than erased, so past days keep their history.
  const removeTask = (task, k) => setState((s) => ({ ...s, tasks: task.repeat === 'daily' && task.from < k
    ? s.tasks.map((t) => (t.id === task.id ? { ...t, until: k } : t))
    : s.tasks.filter((t) => t.id !== task.id) }));
  const clearDemo = () => setState((s) => ({ ...s, tasks: s.tasks.filter((t) => !t.demo) }));

  return <Ctx.Provider value={{ state, error, patch, log, logItem, saveTask, removeTask, clearDemo }}>{children}</Ctx.Provider>;
}
