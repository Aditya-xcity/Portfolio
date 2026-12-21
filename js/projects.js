// Project view-models built from js/data/projects.js (the single source of truth), plus a small data-only preview card.
// Unlike the template this was adapted from, there are no drawn mock UIs: nothing is shown that the data does not say.
import { projects } from './data/projects.js';
import { esc } from './util.js';

export const PROJECTS = projects.map((p, i) => ({
  id: p.id,
  num: String(i + 1).padStart(2, '0'),
  short: p.name,
  name: p.subtitle ? `${p.name} · ${p.subtitle}` : p.name,
  kicker: [p.status, p.year].filter(Boolean).join(' · '),
  summary: p.tagline,
  overview: p.overview,
  features: p.features || [],
  stack: p.stack,
  categories: p.categories || [],
  hue: p.hue ?? 220,
  repo: p.links?.github || '',
  demo: p.links?.demo || '',
  page: `case.html?id=${encodeURIComponent(p.id)}`,
  source: p.source || '',
}));

/** Data-only preview: a tinted card with the project's initial, status and stack. Not a screenshot, and not pretending to be one. */
export function renderPreview(p) {
  const initial = esc([...p.short][0] || '·');
  return `<div class="pv pv-card" style="--hue:${Number(p.hue) || 220}">
    <div class="pv-card-art" aria-hidden="true"><span>${initial}</span></div>
    <div class="pv-card-body">
      <p class="pv-card-kicker">${esc(p.kicker)}</p>
      <h3>${esc(p.short)}</h3>
      <p>${esc(p.summary)}</p>
      <p class="chips">${p.stack.map(s => `<span>${esc(s)}</span>`).join('')}</p>
    </div>
  </div>`;
}
