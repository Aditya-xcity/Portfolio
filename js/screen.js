// Draws the laptop's display into a 2D canvas. The canvas is used as a WebGL
// texture on the 3D screen, and directly as the no-WebGL fallback.
// Two modes: a lock screen, and a miniature IDE whose file list is clickable.
import { FILES, PROFILE, SYNTAX, tokenize } from './content.js';
import { flagship } from './data/flagship.js';

const W = 1600, H = 1024;
const SANS = '"Geist", system-ui, -apple-system, "Segoe UI", sans-serif';
const MONO = '"Geist Mono", ui-monospace, "SF Mono", Menlo, Consolas, monospace';

const THEMES = {
  light: { bg: '#f6f7f9', panel: '#ffffff', side: '#eef0f3', line: '#dfe2e7', text: '#1d1f23', sub: '#6b717c', accent: '#2f6df6', sel: '#dce7fe', gutter: '#a2a8b3' },
  dark:  { bg: '#16181d', panel: '#1d2026', side: '#191b20', line: '#2c3038', text: '#eceef2', sub: '#8d94a0', accent: '#4c86ff', sel: '#243a66', gutter: '#5a616d' },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export class ScreenUI {
  constructor({ onUnlock, onOpen } = {}) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W; this.canvas.height = H;
    this.ctx = this.canvas.getContext('2d');
    this.mode = 'lock';
    this.mix = 0;            // 0 = lock screen, 1 = IDE (animated)
    this.selected = 0;
    this.hover = null;
    this.theme = 'light';
    this.onUnlock = onUnlock; this.onOpen = onOpen;
    this.regions = [];
    this.avatar = new Image();
    this.avatar.onload = () => this.draw();
    this.avatar.src = PROFILE.avatar;
    this.draw();
    // keep the lock-screen clock honest
    this._clock = setInterval(() => { if (this.mix < 1) this.draw(); }, 15000);
  }

  get size() { return { W, H }; }

  setTheme(t) { this.theme = t; this.draw(); }
  setMode(mode) { this.mode = mode; }
  select(i) { if (i !== this.selected && i >= 0 && i < FILES.length) { this.selected = i; this.draw(); } }

  // Advance the lock -> IDE crossfade. Returns true while animating.
  step(dt) {
    const target = this.mode === 'ide' ? 1 : 0;
    if (this.mix === target) return false;
    const speed = dt * 2.4;
    this.mix = target > this.mix ? Math.min(1, this.mix + speed) : Math.max(0, this.mix - speed);
    this.draw();
    return true;
  }

  hitTest(x, y) {
    for (let i = this.regions.length - 1; i >= 0; i--) {
      const r = this.regions[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }

  pointer(x, y) {
    const r = this.hitTest(x, y);
    const key = r ? r.key : null;
    if (key !== this.hover) { this.hover = key; this.draw(); }
    return !!r;
  }

  click(x, y) {
    const r = this.hitTest(x, y);
    if (!r) return false;
    if (r.key === 'unlock') this.onUnlock?.();
    else if (r.key.startsWith('file:')) this.select(+r.key.slice(5));
    else if (r.key === 'open') this.onOpen?.(this.selected);
    return true;
  }

  draw() {
    const ctx = this.ctx;
    this.regions = [];
    const e = this.mix * this.mix * (3 - 2 * this.mix);
    if (e < 1) { ctx.globalAlpha = 1; this.drawLock(ctx); }
    if (e > 0) { ctx.globalAlpha = e; this.drawIDE(ctx); ctx.globalAlpha = 1; }
    if (e >= 0.5) this.regions = this.regions.filter((r) => r.key !== 'unlock');
    else this.regions = this.regions.filter((r) => r.key === 'unlock');
    this.onDraw?.();
  }

  // ---------------------------------------------------------------- lock screen
  drawLock(ctx) {
    const g = ctx.createLinearGradient(0, 0, W * 0.3, H);
    g.addColorStop(0, '#071022'); g.addColorStop(0.55, '#0e1b3d'); g.addColorStop(1, '#1d1442');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const glow = (x, y, r, c) => { const rg = ctx.createRadialGradient(x, y, 0, x, y, r); rg.addColorStop(0, c); rg.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H); };
    glow(W * 0.12, H * 1.05, 760, 'rgba(47,109,246,0.55)');
    glow(W * 0.92, H * 0.95, 680, 'rgba(146,72,255,0.42)');
    glow(W * 0.6, -80, 520, 'rgba(56,189,248,0.16)');

    // faint code wallpaper
    ctx.font = `500 21px ${MONO}`; ctx.textBaseline = 'alphabetic';
    const byId = (id) => FILES.find((f) => f.id === id).code;
    const lines = byId('about').concat([''], byId('skills'));
    ctx.fillStyle = 'rgba(160,185,255,0.10)';
    lines.forEach((l, i) => ctx.fillText(l, 70, 120 + i * 32));
    ctx.fillStyle = 'rgba(160,185,255,0.07)';
    byId('experience').forEach((l, i) => ctx.fillText(l, W - 640, 160 + i * 32));

    const now = new Date();
    const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = `600 32px ${SANS}`; ctx.fillText(date, W / 2, 150);
    ctx.font = `700 150px ${SANS}`; ctx.fillStyle = '#fff'; ctx.fillText(time, W / 2, 300);

    // notifications
    const notes = [
      { icon: '#2f6df6', glyph: '', app: 'iOS Student Developer Program', when: '2026', title: 'Infosys Bootcamp', body: 'Trained in Swift and iOS app development.' },
      { icon: '#16a34a', glyph: 'GH', app: 'GitHub', when: 'Aditya-xcity', title: `${flagship.length} flagship projects`, body: flagship.slice(0, 4).map((p) => p.name).join(' · ') },
    ];
    notes.forEach((n, i) => {
      const x = W / 2 - 330, y = 360 + i * 128, w = 660, h = 112;
      rr(ctx, x, y, w, h, 26); ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke();
      rr(ctx, x + 22, y + 26, 58, 58, 14); ctx.fillStyle = n.icon; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
      if (n.glyph) { ctx.font = `700 22px ${SANS}`; ctx.fillText(n.glyph, x + 51, y + 63); }
      else this.drawSwiftBird(ctx, x + 51, y + 55, 17);
      ctx.textAlign = 'left';
      ctx.font = `600 21px ${SANS}`; ctx.fillStyle = 'rgba(255,255,255,0.95)'; ctx.fillText(n.app, x + 100, y + 38);
      ctx.font = `600 21px ${SANS}`; ctx.fillStyle = '#fff'; ctx.fillText(n.title, x + 100, y + 66);
      ctx.font = `400 19px ${SANS}`; ctx.fillStyle = 'rgba(255,255,255,0.72)'; ctx.fillText(n.body, x + 100, y + 92);
      ctx.textAlign = 'right'; ctx.font = `400 18px ${SANS}`; ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillText(n.when, x + w - 24, y + 38);
    });

    // avatar + name + unlock pill
    const cx = W / 2, cy = 728, r = 54;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.closePath(); ctx.clip();
    if (this.avatar.complete && this.avatar.naturalWidth) ctx.drawImage(this.avatar, cx - r, cy - r, r * 2, r * 2);
    else { ctx.fillStyle = '#3b4a6b'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); }
    ctx.restore();
    ctx.beginPath(); ctx.arc(cx, cy, r + 2, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = `600 30px ${SANS}`;
    ctx.fillText(PROFILE.name, cx, cy + r + 46);
    ctx.font = `400 21px ${SANS}`; ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillText(PROFILE.role, cx, cy + r + 76);
    const pw = 260, ph = 54, px = cx - pw / 2, py = cy + r + 98;
    const hov = this.hover === 'unlock';
    rr(ctx, px, py, pw, ph, 27); ctx.fillStyle = hov ? 'rgba(255,255,255,0.30)' : 'rgba(255,255,255,0.18)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.stroke();
    this.drawLockGlyph(ctx, px + 44, py + ph / 2);
    ctx.fillStyle = '#fff'; ctx.font = `600 22px ${SANS}`; ctx.textAlign = 'left';
    ctx.fillText('Unlock portfolio', px + 68, py + 35);
    this.regions.push({ key: 'unlock', x: px - 10, y: py - 10, w: pw + 20, h: ph + 20 });
    ctx.textAlign = 'left';
  }

  drawLockGlyph(ctx, x, y) {
    ctx.save(); ctx.strokeStyle = '#fff'; ctx.fillStyle = '#fff'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y - 6, 7, Math.PI, 0); ctx.stroke();
    rr(ctx, x - 10, y - 6, 20, 16, 3); ctx.fill(); ctx.restore();
  }

  drawSwiftBird(ctx, x, y, s) {
    // simple stylised bird: two arcs, original drawing
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.moveTo(-s, -s * 0.2);
    ctx.quadraticCurveTo(-s * 0.1, s * 0.75, s * 0.95, s * 0.35);
    ctx.quadraticCurveTo(s * 0.55, s * 0.85, -s * 0.35, s * 0.7);
    ctx.quadraticCurveTo(-s * 0.85, s * 0.45, -s, -s * 0.2);
    ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s * 0.4, -s * 0.85); ctx.quadraticCurveTo(s * 0.9, -s * 0.2, s * 0.95, s * 0.35);
    ctx.lineWidth = s * 0.28; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.restore();
  }

  // ---------------------------------------------------------------- mini IDE
  drawIDE(ctx) {
    const t = THEMES[this.theme];
    ctx.fillStyle = t.bg; ctx.fillRect(0, 0, W, H);

    // toolbar
    ctx.fillStyle = t.panel; ctx.fillRect(0, 0, W, 84);
    ctx.fillStyle = t.line; ctx.fillRect(0, 84, W, 2);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { ctx.beginPath(); ctx.arc(40 + i * 30, 42, 10, 0, 7); ctx.fillStyle = c; ctx.fill(); });
    ctx.font = `600 24px ${SANS}`; ctx.fillStyle = t.text; ctx.textAlign = 'left';
    ctx.fillText('AdityaPortfolio', 150, 51);
    rr(ctx, W / 2 - 300, 20, 600, 44, 12); ctx.fillStyle = t.bg; ctx.fill();
    ctx.font = `500 20px ${SANS}`; ctx.fillStyle = t.sub; ctx.textAlign = 'center';
    ctx.fillText(`Build Succeeded  ·  ${FILES[this.selected].file}`, W / 2, 49);
    ctx.textAlign = 'left';

    // navigator
    const navW = 440;
    ctx.fillStyle = t.side; ctx.fillRect(0, 86, navW, H - 86);
    ctx.fillStyle = t.line; ctx.fillRect(navW, 86, 2, H - 86);
    ctx.font = `600 18px ${SANS}`; ctx.fillStyle = t.sub; ctx.fillText('ADITYABHARDWAJ', 36, 132);
    FILES.forEach((f, i) => {
      const y = 152 + i * 104, x = 18, w = navW - 36, h = 92;
      const sel = i === this.selected, hov = this.hover === `file:${i}`;
      if (sel || hov) {
        ctx.save(); ctx.globalAlpha *= sel ? 1 : 0.7;
        rr(ctx, x, y, w, h, 16); ctx.fillStyle = sel ? t.accent : t.sel; ctx.fill();
        ctx.restore();
      }
      this.drawFileIcon(ctx, f.icon, x + 22, y + 22, sel);
      ctx.font = `600 24px ${MONO}`; ctx.fillStyle = sel ? '#fff' : t.text; ctx.fillText(f.file, x + 84, y + 42);
      ctx.font = `400 20px ${SANS}`; ctx.fillStyle = sel ? 'rgba(255,255,255,0.8)' : t.sub; ctx.fillText(f.label, x + 84, y + 72);
      this.regions.push({ key: `file:${i}`, x, y, w, h });
    });

    // editor
    const ex = navW + 2, ey = 86;
    ctx.fillStyle = t.panel; ctx.fillRect(ex, ey, W - ex, H - ey);
    ctx.fillStyle = t.bg; ctx.fillRect(ex, ey, W - ex, 58);
    ctx.fillStyle = t.line; ctx.fillRect(ex, ey + 58, W - ex, 2);
    rr(ctx, ex + 16, ey + 10, 330, 40, 10); ctx.fillStyle = t.panel; ctx.fill();
    ctx.font = `500 20px ${MONO}`; ctx.fillStyle = t.text; ctx.fillText(FILES[this.selected].file, ex + 36, ey + 37);

    const pal = SYNTAX[this.theme];
    const code = FILES[this.selected].code;
    ctx.font = `500 25px ${MONO}`;
    code.forEach((line, i) => {
      const y = ey + 112 + i * 42;
      ctx.fillStyle = t.gutter; ctx.textAlign = 'right'; ctx.fillText(String(i + 1), ex + 70, y); ctx.textAlign = 'left';
      let x = ex + 100;
      for (const tok of tokenize(line)) { ctx.fillStyle = pal[tok.k]; ctx.fillText(tok.t, x, y); x += ctx.measureText(tok.t).width; }
    });

    // "open" button
    const bw = 300, bh = 64, bx = W - bw - 40, by = H - bh - 40;
    const hov = this.hover === 'open';
    rr(ctx, bx, by, bw, bh, 18); ctx.fillStyle = hov ? '#1f5ae0' : t.accent; ctx.fill();
    ctx.font = `600 24px ${SANS}`; ctx.fillStyle = '#fff'; ctx.textAlign = 'center';
    ctx.fillText(`Open ${FILES[this.selected].label}  →`, bx + bw / 2, by + 41); ctx.textAlign = 'left';
    this.regions.push({ key: 'open', x: bx, y: by, w: bw, h: bh });
  }

  drawFileIcon(ctx, kind, x, y, sel) {
    const colors = { swift: '#f05138', proj: '#2f6df6', git: '#f97316', plist: '#64748b', package: '#a16207', json: '#7c3aed' };
    rr(ctx, x, y, 46, 46, 11); ctx.fillStyle = sel ? 'rgba(255,255,255,0.22)' : colors[kind]; ctx.fill();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = `700 18px ${MONO}`;
    if (kind === 'swift') this.drawSwiftBird(ctx, x + 23, y + 20, 12);
    else ctx.fillText({ proj: 'xc', git: '⎇', plist: 'pl', package: 'pk', json: '{}' }[kind], x + 23, y + 30);
    ctx.textAlign = 'left';
  }
}
