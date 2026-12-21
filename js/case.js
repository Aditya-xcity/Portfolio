// Case-study page: one template, rendered from js/data/projects.js (?id=<project id>).
import { PROJECTS, renderPreview } from './projects.js';
import { $, esc, initTheme } from './util.js';

initTheme();
$('#year').textContent = new Date().getFullYear();

const id = new URLSearchParams(location.search).get('id');
const i = Math.max(0, PROJECTS.findIndex((p) => p.id === id));
const found = PROJECTS.some((p) => p.id === id);
const p = PROJECTS[i];

$('#caseNav').innerHTML = PROJECTS.map((q, j) =>
  `<li><a href="${q.page}"${j === i ? ' class="active" aria-current="page"' : ''}><i class="fi fi-swift"></i><span><b>${esc(q.short)}</b><small>${esc(q.stack.slice(0, 2).join(' · '))}</small></span></a></li>`).join('');

document.title = `${p.name} — Case Study · Aditya Bhardwaj`;
document.querySelector('meta[name=description]').content = p.summary;
$('#crumb').textContent = p.short;
$('#caseEyebrow').innerHTML = `<i class="fi fi-proj"></i>Case study · ${p.num}`;
$('#caseTitle').textContent = p.name;
$('#caseLead').textContent = p.summary;
$('#caseSimTitle').textContent = `Summary · ${p.short}`;

const meta = [
  ['Status', p.kicker.split(' · ')[0] || '—'],
  ['Year', p.kicker.split(' · ')[1] || '—'],
  ['Focus', p.categories.join(' · ') || '—'],
  ['Stack', p.stack.join(' · ')],
];
$('#caseMeta').innerHTML = meta.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');

$('#caseLinks').innerHTML =
  (p.repo ? `<a class="btn btn-primary" href="${esc(p.repo)}" target="_blank" rel="noopener">View on GitHub ↗</a>` : '<span class="muted">No public repository</span>') +
  (p.demo ? `<a class="btn btn-ghost" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo ↗</a>` : '') +
  '<a class="btn btn-ghost" href="index.html#projects">All projects</a>';

const sections = [`<section><h2>Overview</h2><p>${esc(p.overview)}</p></section>`];
if (p.features.length) sections.push(`<section><h2>Key features</h2><ul class="features">${p.features.map((f) => `<li>${esc(f)}</li>`).join('')}</ul></section>`);
sections.push(`<section><h2>Technologies</h2><p class="chips">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</p></section>`);
if (p.source) sections.push(`<section><h2>Notes</h2><p>This entry comes from my résumé (${esc(p.source)}); there is no public repository for it yet.</p></section>`);
if (!found && id) sections.unshift(`<section><p class="muted">No project called “${esc(id)}” was found, so the first project is shown.</p></section>`);
$('#caseSections').innerHTML = sections.join('');
$('#casePreview').innerHTML = renderPreview(p);

const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length], next = PROJECTS[(i + 1) % PROJECTS.length];
$('#casePager').innerHTML =
  `<a href="${prev.page}"><small>← Previous</small><b>${esc(prev.short)}</b></a><a class="next" href="${next.page}"><small>Next →</small><b>${esc(next.short)}</b></a>`;
