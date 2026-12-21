// Reusable flagship project card + the section renderer. One component, seven data rows: no per-project layout.
// Banner images are optional: a neutral placeholder of identical size sits underneath, so a missing or slow image never
// changes the layout. Everything user-visible is set with textContent (no innerHTML on data).
import { flagship, BANNER_DIR, BANNER_EXT, BANNER_SIZE, GITHUB_ALL } from './data/flagship.js';

const GH_PATH = 'M8 .2a8 8 0 0 0-2.5 15.6c.4 0 .5-.2.5-.4v-1.5c-2.2.5-2.7-1-2.7-1-.4-.9-.9-1.2-.9-1.2-.7-.5.1-.5.1-.5.8.1 1.2.8 1.2.8.7 1.3 1.9.9 2.4.7 0-.5.3-.9.5-1.1-1.8-.2-3.6-.9-3.6-4 0-.9.3-1.6.8-2.1-.1-.2-.4-1 .1-2.1 0 0 .7-.2 2.2.8a7.4 7.4 0 0 1 4 0c1.5-1 2.2-.8 2.2-.8.4 1.1.2 1.9.1 2.1.5.6.8 1.3.8 2.1 0 3.1-1.9 3.8-3.6 4 .3.3.6.8.6 1.5v2.2c0 .2.1.5.6.4A8 8 0 0 0 8 .2';
const NS = 'http://www.w3.org/2000/svg';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}
function ghIcon(size = 18) {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 16 16'); s.setAttribute('width', size); s.setAttribute('height', size); s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', GH_PATH); p.setAttribute('fill', 'currentColor');
  s.append(p);
  return s;
}
function externalLink(href, cls) {
  const a = el('a', cls);
  a.href = href; a.target = '_blank'; a.rel = 'noopener noreferrer';
  return a;
}

/** Banner: placeholder underneath, <img> on top. The image only becomes visible once it has actually loaded. */
function createBanner(p) {
  const box = el('div', 'fp-banner');
  box.dataset.state = 'loading';
  box.style.setProperty('--fp-ratio', `${BANNER_SIZE.width} / ${BANNER_SIZE.height}`);
  const ph = el('div', 'fp-ph');
  ph.setAttribute('aria-hidden', 'true');
  ph.append(el('span', 'fp-ph-size', `${BANNER_SIZE.width} × ${BANNER_SIZE.height}`), el('span', 'fp-ph-note', 'banner placeholder'));
  const img = new Image();
  img.className = 'fp-img';
  img.alt = ''; // decorative: the project name sits right below
  img.width = BANNER_SIZE.width; img.height = BANNER_SIZE.height;
  // Keep lazy loading, but decode synchronously: with decoding="async" the last banner could stay unpainted (a blank
  // box) after the user scrolled through the earlier cards. Verified in Chromium; the cost is one small WebP decode.
  img.loading = 'lazy'; img.decoding = 'sync';
  img.addEventListener('load', () => { box.dataset.state = 'ready'; });
  img.addEventListener('error', () => { box.dataset.state = 'missing'; img.remove(); });
  img.src = `${BANNER_DIR}${p.banner}.${BANNER_EXT}`;
  box.append(ph, img);
  return box;
}

/** One project card. `p` is a row from data/flagship.js. */
export function createProjectCard(p, index) {
  const card = el('article', 'fp-card');
  card.dataset.project = p.id;
  card.setAttribute('aria-labelledby', `fp-${p.id}-title`);

  const body = el('div', 'fp-body');
  const head = el('div', 'fp-head');
  const titles = el('div', 'fp-titles');
  titles.append(el('p', 'fp-num', String(index + 1).padStart(2, '0')));
  const h3 = el('h3', 'fp-title', p.name); h3.id = `fp-${p.id}-title`;
  titles.append(h3, el('p', 'fp-sub', p.subtitle));
  const gh = externalLink(p.github, 'fp-gh');
  gh.setAttribute('aria-label', `${p.name} on GitHub (opens in a new tab)`);
  gh.title = 'View on GitHub';
  gh.append(ghIcon(18));
  head.append(titles, gh);

  body.append(head, el('p', 'fp-desc', p.description));

  if (p.attribution) {
    const a = el('p', 'fp-attr', `${p.attribution.text} `);
    const l = externalLink(p.attribution.href, 'fp-attr-link'); l.textContent = p.attribution.label;
    a.append(l, '. Original authorship belongs to the upstream project.');
    body.append(a);
  }

  const tags = el('ul', 'fp-tags'); tags.setAttribute('aria-label', 'Technologies');
  for (const t of p.tags) tags.append(el('li', null, t));
  body.append(tags);

  card.append(createBanner(p), body);
  return card;
}

/** Fills the grid and the closing "View More on GitHub" button (one button, after the last card). */
export function renderFlagship(grid, moreHost) {
  grid.replaceChildren(...flagship.map(createProjectCard));
  if (moreHost) {
    const btn = externalLink(GITHUB_ALL, 'btn btn-ghost fp-more-btn');
    btn.append(ghIcon(18), document.createTextNode('View More on GitHub'));
    moreHost.replaceChildren(btn);
  }
}
