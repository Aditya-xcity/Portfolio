import { FILES, PROFILE, highlightHTML } from './content.js';
import { skills } from './data/profile.js';
import { $, $$, clamp, esc, initTheme } from './util.js';
import { ScreenUI } from './screen.js';
import { PROJECTS, renderPreview } from './projects.js';
import { renderFlagship } from './flagship.js';

const root = document.documentElement;
const reducedMotion = root.classList.contains('reduced-motion');

// ------------------------------------------------------------------ theme
let laptop = null;
const screenUI = new ScreenUI({
  onUnlock: () => enterWorkspace(),
  onOpen: (i) => openFile(FILES[i].id),
});

initTheme((t) => { screenUI.setTheme(t); laptop?.setTheme(t); });

// ------------------------------------------------------------------ intro scroll
const intro = $('#intro');
const app = $('#app');
const stage = $('#stage');

function introLength() { return Math.max(1, intro.offsetHeight - innerHeight); }
function progress() { return reducedMotion ? 0 : clamp(scrollY / introLength()); }

function onScroll() {
  const p = progress();
  // the workspace fades in over the zoomed-in screen
  const fade = reducedMotion ? 1 : clamp((p - 0.9) / 0.09);
  const flash = reducedMotion ? 0 : clamp((p - 0.8) / 0.1);
  app.style.setProperty('--enter', fade.toFixed(3));
  stage.style.setProperty('--flash', flash.toFixed(3));
  app.classList.toggle('is-live', fade > 0.98);
  stage.classList.toggle('is-scrolled', p > 0.02);
  laptop?.poke();
}
addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll);

function workspaceTop() { return app.getBoundingClientRect().top + scrollY; }
function enterWorkspace() {
  scrollTo({ top: workspaceTop(), behavior: reducedMotion ? 'auto' : 'smooth' });
}
$('#skipIntro').addEventListener('click', enterWorkspace);

function openFile(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

// ------------------------------------------------------------------ 3D boot
const loader = $('#loader');
let loaderDone = false;
function hideLoader() {
  if (loaderDone) return;
  loaderDone = true;
  loader.classList.add('done');
  setTimeout(() => loader.remove(), 700);
}
setTimeout(hideLoader, 7000); // never block the page

function hasWebGL() {
  if (new URLSearchParams(location.search).has('no3d')) return false; // test the fallback
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch { return false; }
}

function showFallback() {
  $('#laptopCanvas').hidden = true;
  const fb = $('#stageFallback');
  fb.hidden = false;
  const host = $('#fallbackScreen');
  screenUI.canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(screenUI.canvas);
  host.addEventListener('click', (ev) => {
    const r = screenUI.canvas.getBoundingClientRect();
    const { W, H } = screenUI.size;
    const x = ((ev.clientX - r.left) / r.width) * W, y = ((ev.clientY - r.top) / r.height) * H;
    if (!screenUI.click(x, y)) enterWorkspace();
  });
  stage.classList.add('is-fallback');
  hideLoader();
}

async function boot3D() {
  if (!hasWebGL()) return showFallback();
  try {
    await Promise.race([document.fonts?.load('700 40px "Geist"'), new Promise((r) => setTimeout(r, 1500))]);
    screenUI.draw();
    const { createLaptop } = await import('./laptop.js');
    laptop = createLaptop({
      canvas: $('#laptopCanvas'),
      screenUI,
      getProgress: progress,
      reducedMotion,
      onReady: hideLoader,
      onError: () => showFallback(),
    });
    if (!laptop) return showFallback();
    laptop.setTheme(root.dataset.theme);
  } catch (err) {
    console.warn('3D laptop unavailable, showing fallback.', err);
    showFallback();
  }
}
boot3D();
onScroll();

// ------------------------------------------------------------------ files: active + read state
const READ_KEY = 'ab-read-files';
function loadRead() {
  try { return JSON.parse(sessionStorage.getItem(READ_KEY) || '["about"]').filter((id) => FILES.some((f) => f.id === id)); }
  catch { return ['about']; } // storage blocked or corrupt: start fresh
}
const read = new Set(loadRead());
const fileLinks = $$('#fileList a');
let active = 'about';

function renderStatus() {
  const f = FILES.find((x) => x.id === active) || FILES[0];
  $('#statusText').textContent = `Compiled ${f.file}`;
  $('#statusCount').textContent = `${read.size} of ${FILES.length} files read`;
  $('#statusBar').style.width = `${(read.size / FILES.length) * 100}%`;
  fileLinks.forEach((a) => {
    const id = a.dataset.file;
    a.classList.toggle('active', id === active);
    if (id === active) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    if (id === active) {
      const nav = a.closest('.navigator');
      if (nav && nav.scrollWidth > nav.clientWidth) {
        nav.scrollTo({ left: a.offsetLeft - (nav.clientWidth - a.offsetWidth) / 2, behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
    const r = a.querySelector('.read');
    r.classList.toggle('is-read', read.has(id));
    r.setAttribute('aria-label', read.has(id) ? 'read' : 'not read yet');
  });
  $('#reportCount').textContent = `${read.size} of ${FILES.length} files read so far.`;
  const unread = FILES.filter((x) => !read.has(x.id));
  $('#reportSub').textContent = unread.length ? 'Still unread:' : 'Every file compiled. Thanks for reading.';
  $('#reportList').innerHTML = unread.map((x) => `<li><a href="#${x.id}"><b>${x.file}</b> ${x.label}</a></li>`).join('');
}

const sectionObserver = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (!e.isIntersecting) continue;
    const id = e.target.dataset.file;
    active = id;
    if (!read.has(id)) { read.add(id); try { sessionStorage.setItem(READ_KEY, JSON.stringify([...read])); } catch { /* not persisted */ } }
    const idx = FILES.findIndex((x) => x.id === id);
    screenUI.select(idx);
    renderStatus();
  }
}, { rootMargin: '-35% 0px -55% 0px' });
$$('.file-section').forEach((s) => sectionObserver.observe(s));
renderStatus();

// keep the file list item in view on small screens (horizontal tab strip)
fileLinks.forEach((a) => a.addEventListener('click', (ev) => {
  ev.preventDefault();
  openFile(a.dataset.file);
}));
$$('a[href^="#"]:not(#fileList a)').forEach((a) => {
  const id = a.getAttribute('href').slice(1);
  if (!id || !document.getElementById(id)) return;
  a.addEventListener('click', (ev) => { ev.preventDefault(); openFile(id); });
});

// ------------------------------------------------------------------ About: code + Run
$('#aboutCode').innerHTML = FILES[0].code
  .map((l, i) => `<span class="ln">${i + 1}</span>${highlightHTML(l) || ' '}`).join('\n');

let built = false;
function runBuild() {
  if (built) return;
  built = true;
  const state = $('#buildState'), foot = $('#buildFoot'), btn = $('#runBtn');
  btn.disabled = true;
  btn.classList.add('running');
  const steps = reducedMotion
    ? [['Build Succeeded', 'Build Succeeded · 0 warnings']]
    : [['Compiling…', 'Compiling AdityaBhardwaj.swift'], ['Linking…', 'Linking AdityaPortfolio'], ['Build Succeeded', 'Build Succeeded · 0 warnings']];
  steps.forEach(([s, f], i) => setTimeout(() => {
    state.textContent = s; foot.textContent = f;
    if (i === steps.length - 1) {
      state.classList.add('ok');
      btn.classList.remove('running');
      $('#phone').classList.add('launched');
      $('#phoneApp').setAttribute('aria-hidden', 'false');
      $('#phoneApp').removeAttribute('inert');
    }
  }, reducedMotion ? 0 : i * 650));
}
$('#runBtn').addEventListener('click', runBuild);
// auto-run once the About file has been on screen for a moment
new IntersectionObserver((entries, obs) => {
  if (entries[0].isIntersecting) { setTimeout(runBuild, 1400); obs.disconnect(); }
}, { threshold: 0.5 }).observe($('.xcode'));

// ------------------------------------------------------------------ Projects inspector (rendered from js/data/projects.js)
const tabsHost = $('#projTabs');
tabsHost.innerHTML = PROJECTS.map((p, i) =>
  `<button role="tab" aria-selected="false" aria-controls="proj-panel" data-proj="${i}"><span class="pl-num">${p.num}</span><span><b>${esc(p.short)}</b><small>${esc(p.stack.slice(0, 3).join(' · '))}</small></span></button>`).join('');
$('#projectsSub').textContent = `· ${PROJECTS.length} earlier projects`;
renderFlagship($('#flagshipGrid'), $('#flagshipMore'));
const tabs = $$('#projTabs [role=tab]');
function showProject(i) {
  const p = PROJECTS[i];
  tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(i === j)); t.tabIndex = i === j ? 0 : -1; });
  $('#simTitle').textContent = `Summary · ${p.short}`;
  $('#projName').textContent = p.name;
  $('#projKicker').textContent = p.kicker;
  $('#projSummary').textContent = p.summary;
  $('#projProblem').textContent = p.overview;
  $('#projFeaturesWrap').hidden = !p.features.length;
  $('#projFeatures').innerHTML = p.features.map((f) => `<li>${esc(f)}</li>`).join('');
  $('#projStack').innerHTML = p.stack.map((x) => `<span>${esc(x)}</span>`).join('');
  $('#projLinks').innerHTML =
    `<a class="btn btn-primary" href="${p.page}">Read the case study</a>` +
    (p.repo ? `<a class="btn btn-ghost" href="${esc(p.repo)}" target="_blank" rel="noopener">GitHub ↗</a>` : '<span class="muted">Source not public</span>') +
    (p.demo ? `<a class="btn btn-ghost" href="${esc(p.demo)}" target="_blank" rel="noopener">Live demo ↗</a>` : '');
  const screen = $('#simScreen');
  screen.innerHTML = renderPreview(p);
  screen.classList.remove('swap'); void screen.offsetWidth; screen.classList.add('swap');
}
tabs.forEach((t, i) => {
  t.addEventListener('click', () => showProject(i));
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = (i + d + tabs.length) % tabs.length;
    tabs[n].focus(); showProject(n);
  });
});
showProject(0);

// ------------------------------------------------------------------ About facts + Skills (derived from the same data)
$('#factLangs').textContent = skills[0].items.join(', ');
const feat = PROJECTS.filter((p) => ['khelo', 'geodetect', 'pyq-portal'].includes(p.id)).map((p) => p.short);
$('#aboutProjects').textContent = `My ${PROJECTS.length} projects so far include ${feat.join(', ')} and more, written in ${[...new Set(PROJECTS.flatMap((p) => p.stack))].filter((x) => ['Kotlin', 'Python', 'JavaScript', 'Swift'].includes(x)).join(', ')}.`;
const usedIn = (item) => {
  const k = item.toLowerCase();
  return PROJECTS.filter((p) => p.stack.some((x) => x.toLowerCase() === k)).map((p) => p.short);
};
$('#skillGroups').innerHTML = skills.map((g) => `<div class="dep-group"><h3>${esc(g.group)}</h3><dl>${g.items.map((it) => {
  const u = usedIn(it);
  return `<div><dt>${esc(it)}</dt><dd>${u.length ? `Used in ${esc(u.slice(0, 4).join(', '))}${u.length > 4 ? ` and ${u.length - 4} more` : ''}.` : 'Listed on my résumé.'}</dd></div>`;
}).join('')}</dl></div>`).join('');

// ------------------------------------------------------------------ Contact
const toast = $('#toast');
let toastTimer;
function showToast(msg) {
  toast.textContent = msg; toast.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}
$('#composeForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const subject = $('#msgSubject').value.trim() || 'Hello Aditya';
  const body = $('#msgBody').value.trim();
  location.href = `mailto:${PROFILE.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
$('#copyEmail').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(PROFILE.email); showToast('Email copied to clipboard'); }
  catch { showToast(PROFILE.email); }
});

$('#year').textContent = new Date().getFullYear();

// If the page opens on a deep link (e.g. /#projects), jump past the intro.
if (location.hash && document.getElementById(location.hash.slice(1)) && location.hash !== '#intro') {
  requestAnimationFrame(() => document.getElementById(location.hash.slice(1)).scrollIntoView());
}
