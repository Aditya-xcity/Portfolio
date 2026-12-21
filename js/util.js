// Tiny helpers shared by every page script: DOM helpers, escaping, and the light/dark toggle.
// (One definition here instead of a copy per file; kept in a single module to save a request.)
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
/** Escapes text for use in HTML text or attribute values. */
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ---- theme toggle (home page + case-study page) ----
// First paint is handled by the tiny inline script in each page's <head>; this wires up the buttons and keeps following
// the system setting until the visitor picks a theme. Storage can throw (private mode), so it is guarded.
const KEY = 'theme';
const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
const write = (t) => { try { localStorage.setItem(KEY, t); } catch { /* storage unavailable: theme just won't persist */ } };

/** @param {(theme: 'light'|'dark') => void} [onChange] called now and after every change */
export function initTheme(onChange) {
  const root = document.documentElement;
  const buttons = [...document.querySelectorAll('[data-theme-set]')];
  const set = (t, persist = true) => {
    root.dataset.theme = t;
    if (persist) write(t);
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themeSet === t)));
    onChange?.(t);
  };
  buttons.forEach((b) => b.addEventListener('click', () => set(b.dataset.themeSet)));
  set(root.dataset.theme, false);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => { if (!read()) set(e.matches ? 'dark' : 'light', false); });
}
