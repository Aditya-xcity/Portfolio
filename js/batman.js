// Floating Batman button + video dialog (carried over from the previous version of this site).
// The <video> element is created, and its src set, ONLY after the user clicks. Nothing downloads before that.
// Self-contained: no framework, no shared helpers. Styles live in css/aditya.css (.bat-*).

const SRC = 'assets/media/batman.mp4';
const NS = 'http://www.w3.org/2000/svg';

// Original, generic wing-shaped glyph (not the official emblem). 24x24 stroke icons.
const PATHS = {
  bat: '<path d="M12 8c.8-1.4 1.8-2.2 3-2.6l-.2 2.4c2.4.4 4.7 1.7 7.2 4.2-1.7-.4-3.2-.2-4.3.5-1.3-.8-2.3-.7-3.1.2L12 17l-2.6-4.3c-.8-.9-1.8-1-3.1-.2-1.1-.7-2.6-.9-4.3-.5C4.5 9.5 6.8 8.2 9.2 7.8L9 5.4C10.2 5.8 11.2 6.6 12 8z"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  pause: '<path d="M7 4h3v16H7zm7 0h3v16h-3z"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  mute: '<path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 10 4 4m0-4-4 4"/>',
  expand: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
};
function icon(name, size = 22) {
  const s = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', width: size, height: size, fill: 'none', stroke: 'currentColor', 'stroke-width': 1.7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' })) s.setAttribute(k, v);
  s.innerHTML = PATHS[name]; // static, trusted strings only
  return s;
}
function el(tag, cls, attrs = {}, ...kids) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  for (const [k, v] of Object.entries(attrs)) { if (v === true) n.setAttribute(k, ''); else if (v !== false && v != null) n.setAttribute(k, v); }
  n.append(...kids.filter(Boolean));
  return n;
}
const fmt = t => { if (!Number.isFinite(t)) return '0:00'; const s = Math.floor(t); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

let active = null;

export function openBatman(opener) {
  if (active) return;
  const prevFocus = opener || document.activeElement;
  const video = el('video', 'bat-vid', { playsinline: true, preload: 'none', 'aria-label': 'Batman video' });
  const swap = (btn, name, label) => { btn.replaceChildren(icon(name)); btn.setAttribute('aria-label', label); };
  const playBtn = el('button', 'bat-vbtn', { type: 'button', 'aria-label': 'Play' }, icon('play'));
  const muteBtn = el('button', 'bat-vbtn', { type: 'button', 'aria-label': 'Mute' }, icon('volume'));
  const fsBtn = el('button', 'bat-vbtn', { type: 'button', 'aria-label': 'Fullscreen' }, icon('expand'));
  const seek = el('input', 'bat-seek', { type: 'range', min: '0', max: '100', step: '0.1', value: '0', 'aria-label': 'Seek', 'aria-valuetext': '0:00 of 0:00', disabled: true });
  const time = el('span', 'bat-time', {}, '0:00 / 0:00');
  const closeBtn = el('button', 'bat-vclose', { type: 'button', 'aria-label': 'Close video' }, icon('close'));
  const msg = el('p', 'bat-vmsg', { role: 'alert', hidden: true });
  const bigPlay = el('button', 'bat-vbig', { type: 'button', 'aria-label': 'Play video', hidden: true }, icon('play', 44));
  const stage = el('div', 'bat-stage', {}, video, bigPlay, msg,
    el('div', 'bat-controls', {}, playBtn, el('div', 'bat-seekwrap', {}, seek), time, muteBtn, fsBtn));
  const dlg = el('dialog', 'bat-vdlg', { 'aria-label': 'Batman video' }, closeBtn, stage);
  document.body.append(dlg);

  const showPlay = () => { bigPlay.hidden = false; };
  const toggle = () => { video.paused ? video.play().catch(showPlay) : video.pause(); };
  function close() {
    if (!active) return;
    active = null;
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    video.pause(); video.removeAttribute('src'); video.load();
    dlg.close?.(); dlg.remove();
    document.removeEventListener('keydown', onKey, true);
    if (prevFocus && prevFocus.isConnected) prevFocus.focus?.();
  }
  function onKey(e) {
    if (e.key !== 'Tab') return; // keep focus inside the dialog
    const f = [...dlg.querySelectorAll('button:not([hidden]):not([disabled]),input:not([disabled])')];
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (document.activeElement === last || !dlg.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
  }
  document.addEventListener('keydown', onKey, true);
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  closeBtn.addEventListener('click', close);
  dlg.addEventListener('click', e => { if (e.target === dlg) close(); }); // scrim click
  playBtn.addEventListener('click', toggle);
  bigPlay.addEventListener('click', () => { bigPlay.hidden = true; toggle(); });
  video.addEventListener('click', toggle);
  video.addEventListener('play', () => { bigPlay.hidden = true; swap(playBtn, 'pause', 'Pause'); });
  video.addEventListener('pause', () => swap(playBtn, 'play', 'Play'));
  muteBtn.addEventListener('click', () => { video.muted = !video.muted; swap(muteBtn, video.muted ? 'mute' : 'volume', video.muted ? 'Unmute' : 'Mute'); });
  fsBtn.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
    else video.webkitEnterFullscreen?.();
  });
  const upd = () => {
    const d = video.duration, t = video.currentTime;
    if (Number.isFinite(d) && d > 0) { seek.disabled = false; seek.max = d; seek.value = t; seek.style.setProperty('--p', `${(t / d) * 100}%`); }
    const txt = `${fmt(t)} of ${fmt(d)}`;
    seek.setAttribute('aria-valuetext', txt); time.textContent = `${fmt(t)} / ${fmt(d)}`;
  };
  video.addEventListener('timeupdate', upd); video.addEventListener('loadedmetadata', upd); video.addEventListener('durationchange', upd);
  seek.addEventListener('input', () => { video.currentTime = Number(seek.value); upd(); });
  video.addEventListener('ended', () => swap(playBtn, 'play', 'Replay'));
  video.addEventListener('error', () => {
    if (!video.getAttribute('src')) return; // error from our own cleanup
    msg.textContent = 'This video could not be loaded. Please check your connection and try again.'; msg.hidden = false;
    bigPlay.hidden = true; playBtn.disabled = seek.disabled = true;
  });

  active = { close };
  dlg.showModal();
  playBtn.focus();
  // Sound on, and fullscreen. Both are allowed here because this runs inside the user's click. If the browser still refuses
  // (no fullscreen API, or iOS), the dialog simply stays windowed and the big play button appears if autoplay is blocked.
  video.muted = false; video.volume = 1;
  if (stage.requestFullscreen) stage.requestFullscreen().catch(() => {});
  else { try { video.webkitEnterFullscreen?.(); } catch { /* iOS needs loaded metadata; stay windowed */ } }
  video.src = new URL(SRC, document.baseURI).href; // first and only request for the file, triggered by the user's click
  video.play().catch(showPlay);
}

function mount() {
  if (document.querySelector('.bat-logo')) return;
  const btn = el('button', 'bat-logo', { type: 'button', 'aria-label': 'Play Batman video', title: 'Play Batman video' }, icon('bat', 24));
  btn.addEventListener('click', () => openBatman(btn));
  document.body.append(btn);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
