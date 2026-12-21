// Interactive 3D laptop, built procedurally with Three.js (no external model).
// - lid opens on load
// - scroll progress drives a camera move from a three-quarter view into the screen
// - the pointer tilts the laptop slightly; horizontal drag spins it
// - the display is a live CanvasTexture (ScreenUI) that reacts to hover and clicks
import * as THREE from 'three';
import { RoomEnvironment } from '../vendor/three/RoomEnvironment.js';
import { clamp } from './util.js';

const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const range = (p, a, b) => clamp((p - a) / (b - a));

// Dimensions (scene units ≈ 10 cm)
const BASE = { w: 3.2, d: 2.2, t: 0.1 };
const LID = { w: 3.2, h: 2.12, t: 0.055 };
const SCREEN = { w: 3.02, h: 3.02 * (1024 / 1600) };
const SCREEN_BOTTOM = 0.11;           // bottom bezel
const LID_OPEN = -0.32;               // radians, leaning back (≈108° opening)
const LID_CLOSED = Math.PI / 2 - 0.012;

function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

// Rounded slab: shape in XY, thickness t centred on z = 0
function slab(w, h, t, r, bevel) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w - 2 * bevel, h - 2 * bevel, r), {
    depth: t - 2 * bevel, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel,
    bevelSegments: 5, curveSegments: 14,
  });
  g.translate(0, 0, -(t - 2 * bevel) / 2);
  return g;
}

function dotsTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 512;
  const x = c.getContext('2d');
  x.fillStyle = '#000';
  for (let row = 0; row < 64; row++) for (let col = 0; col < 8; col++) {
    x.beginPath(); x.arc(4 + col * 8 + (row % 2) * 4, 4 + row * 8, 1.6, 0, 7); x.fill();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

function shadowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128);
  g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.45, 'rgba(0,0,0,0.38)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

function buildLaptop(screenTexture, maxAniso) {
  const root = new THREE.Group();

  const aluminium = new THREE.MeshPhysicalMaterial({
    color: 0x8797ae, metalness: 0.92, roughness: 0.36, clearcoat: 0.3, clearcoatRoughness: 0.35, envMapIntensity: 0.9,
  });
  const darkMetal = new THREE.MeshStandardMaterial({ color: 0x23262c, metalness: 0.7, roughness: 0.45 });
  const keyMat = new THREE.MeshStandardMaterial({ color: 0x16181c, metalness: 0.15, roughness: 0.62 });
  const wellMat = new THREE.MeshStandardMaterial({ color: 0x0d0f12, metalness: 0.3, roughness: 0.7 });

  // ---- base
  const baseGeo = slab(BASE.w, BASE.d, BASE.t, 0.15, 0.03);
  baseGeo.rotateX(-Math.PI / 2);
  const base = new THREE.Mesh(baseGeo, aluminium);
  base.position.y = BASE.t / 2;
  root.add(base);
  const top = BASE.t + 0.0006;

  // keyboard well
  const kbW = 2.5, kbD = 1.08, kbZ = -0.36;
  const well = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(kbW + 0.06, kbD + 0.06, 0.04)), wellMat);
  well.rotation.x = -Math.PI / 2; well.position.set(0, top, kbZ);
  root.add(well);

  // keys — instanced boxes laid out row by row (widths in key units)
  const rows = [
    { h: 0.55, keys: [1.5, ...Array(12).fill(1), 1.5] },
    { h: 1, keys: [...Array(13).fill(1), 2] },
    { h: 1, keys: [1.5, ...Array(12).fill(1), 1.5] },
    { h: 1, keys: [1.75, ...Array(11).fill(1), 2.25] },
    { h: 1, keys: [2.25, ...Array(10).fill(1), 2.75] },
    { h: 1, keys: [1, 1, 1, 1.25, 5.5, 1.25, 1, 'arrows'] },
  ];
  const u = kbW / 15, gap = 0.12 * u;
  const totalH = rows.reduce((s, r) => s + r.h, 0) * u;
  const placements = [];
  let zCursor = kbZ - totalH / 2;
  for (const row of rows) {
    let x = -kbW / 2;
    const rh = row.h * u;
    for (const k of row.keys) {
      if (k === 'arrows') {
        const half = (rh - gap) / 2;
        placements.push([x + 0.5 * u, zCursor + rh / 2 + half / 2, u - gap, half - gap * 0.3]);   // left (lower half)
        placements.push([x + 1.5 * u, zCursor + gap / 2 + half / 2, u - gap, half - gap * 0.3]);  // up
        placements.push([x + 1.5 * u, zCursor + rh / 2 + half / 2, u - gap, half - gap * 0.3]);   // down
        placements.push([x + 2.5 * u, zCursor + rh / 2 + half / 2, u - gap, half - gap * 0.3]);   // right
        x += 3 * u;
        continue;
      }
      placements.push([x + (k * u) / 2, zCursor + rh / 2, k * u - gap, rh - gap]);
      x += k * u;
    }
    zCursor += rh;
  }
  const keyH = 0.016;
  const keyGeo = new THREE.BoxGeometry(1, keyH, 1);
  const keys = new THREE.InstancedMesh(keyGeo, keyMat, placements.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion();
  placements.forEach(([x, z, w, d], i) => {
    m.compose(new THREE.Vector3(x, top + keyH / 2, z), q, new THREE.Vector3(w, 1, d));
    keys.setMatrixAt(i, m);
  });
  root.add(keys);

  // speaker grilles
  const dots = dotsTexture();
  const grilleMat = new THREE.MeshBasicMaterial({ map: dots, transparent: true, opacity: 0.55, depthWrite: false, alphaTest: 0.05 });
  dots.wrapT = THREE.RepeatWrapping;
  for (const sx of [-1, 1]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.13, kbD), grilleMat);
    g.rotation.x = -Math.PI / 2; g.position.set(sx * (kbW / 2 + 0.17), top + 0.0004, kbZ);
    root.add(g);
  }

  // trackpad
  const pad = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(1.38, 0.8, 0.06)),
    new THREE.MeshPhysicalMaterial({ color: 0x7f8fa6, metalness: 0.8, roughness: 0.26, clearcoat: 0.6 })
  );
  pad.rotation.x = -Math.PI / 2; pad.position.set(0, top + 0.0003, 0.6);
  root.add(pad);

  // front thumb notch
  const notch = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.008, 0.02), darkMetal);
  notch.position.set(0, BASE.t - 0.006, BASE.d / 2 - 0.002);
  root.add(notch);

  // hinge
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, LID.w - 0.6, 24), darkMetal);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, BASE.t + 0.005, -BASE.d / 2 + 0.03);
  root.add(hinge);

  // ---- lid (pivot at the hinge)
  const lid = new THREE.Group();
  lid.position.set(0, BASE.t, -BASE.d / 2 + LID.t);
  root.add(lid);

  const lidGeo = slab(LID.w, LID.h, LID.t, 0.15, 0.02);
  lidGeo.translate(0, LID.h / 2, -LID.t / 2);         // occupies z ∈ [-t, 0], y ∈ [0, h]
  lid.add(new THREE.Mesh(lidGeo, aluminium));

  const bezel = new THREE.Mesh(
    new THREE.ShapeGeometry(roundedRect(LID.w - 0.05, LID.h - 0.05, 0.13)),
    new THREE.MeshPhysicalMaterial({ color: 0x040405, metalness: 0.2, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.05 })
  );
  bezel.position.set(0, LID.h / 2, 0.0006);
  lid.add(bezel);

  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = maxAniso;
  screenTexture.generateMipmaps = true;
  screenTexture.minFilter = THREE.LinearMipmapLinearFilter;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshBasicMaterial({ map: screenTexture, toneMapped: false })
  );
  screen.position.set(0, SCREEN_BOTTOM + SCREEN.h / 2, 0.0012);
  lid.add(screen);

  // subtle glass sheen over the display
  const glass = new THREE.Mesh(
    new THREE.PlaneGeometry(SCREEN.w, SCREEN.h),
    new THREE.MeshPhysicalMaterial({ color: 0x000000, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.08, depthWrite: false })
  );
  glass.position.set(0, screen.position.y, 0.0018);
  lid.add(glass);

  const camNotch = new THREE.Mesh(new THREE.ShapeGeometry(roundedRect(0.34, 0.085, 0.03)), new THREE.MeshBasicMaterial({ color: 0x020203 }));
  camNotch.position.set(0, SCREEN_BOTTOM + SCREEN.h - 0.03, 0.0022);
  lid.add(camNotch);
  const lens = new THREE.Mesh(new THREE.CircleGeometry(0.012, 20), new THREE.MeshPhysicalMaterial({ color: 0x0b1530, roughness: 0.1, clearcoat: 1 }));
  lens.position.set(0, SCREEN_BOTTOM + SCREEN.h - 0.025, 0.0026);
  lid.add(lens);

  // contact shadow
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 4.2),
    new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, opacity: 0.42, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.set(0, -0.002, 0.05);
  root.add(shadow);

  return { root, lid, screen, shadow };
}

export function createLaptop({ canvas, screenUI, getProgress, reducedMotion, onReady, onError }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    onError?.(err); return null;
  }
  const isSmall = () => Math.min(innerWidth, innerHeight) < 700;
  renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall() ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  scene.add(new THREE.HemisphereLight(0xffffff, 0x8090a8, 0.6));
  const key = new THREE.DirectionalLight(0xffffff, 1.3); key.position.set(3, 6, 4); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9db8ff, 0.7); rim.position.set(-4, 3, -5); scene.add(rim);

  const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 100);
  const texture = new THREE.CanvasTexture(screenUI.canvas);
  const { root, lid, screen, shadow } = buildLaptop(texture, renderer.capabilities.getMaxAnisotropy());
  scene.add(root);
  screenUI.onDraw = () => { texture.needsUpdate = true; dirty = true; };

  // ------------------------------------------------------------ state
  let dirty = true, running = false, visible = true, raf = 0, last = performance.now();
  let openT = reducedMotion ? 1 : 0;           // lid opening animation
  let pSmooth = getProgress();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  // drag-to-spin: dragYaw (rad) springs back to 0 after release; dragVel in rad/s
  let dragYaw = 0, dragVel = 0, dragging = false, dragStartX = 0, lastDragX = 0, lastDragT = 0, dragMoved = false;
  let tiltLock = null;   // cursor position at release; hover tilt resumes once it moves away

  const tmp = { C: new THREE.Vector3(), N: new THREE.Vector3(), P: new THREE.Vector3(), T: new THREE.Vector3(), P0: new THREE.Vector3(), P1: new THREE.Vector3(), T0: new THREE.Vector3() };

  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    dirty = true;
  }

  // Camera distance so the whole laptop fits in view horizontally
  function fitDistance(halfWidth) {
    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return halfWidth / (tanV * camera.aspect);
  }

  function update(dt) {
    const p = getProgress();
    pSmooth = reducedMotion ? p : lerp(pSmooth, p, 1 - Math.pow(0.0009, dt));
    if (Math.abs(pSmooth - p) < 0.0004) pSmooth = p;

    // lid opening on load
    if (openT < 1) openT = Math.min(1, openT + dt / 1.9);
    const o = easeOutCubic(openT);
    lid.rotation.x = lerp(LID_CLOSED, LID_OPEN, o);

    // pointer parallax (eased), fades out as we zoom in
    const follow = 1 - Math.pow(0.002, dt);
    pointer.sx += (pointer.x - pointer.sx) * follow;
    pointer.sy += (pointer.y - pointer.sy) * follow;
    if (!dragging) {
      // critically damped spring back to centre (~0.7 s), frame-rate independent
      const k = 38, c = 2 * Math.sqrt(k);
      const steps = Math.ceil(dt / 0.008);
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        dragVel += (-k * dragYaw - c * dragVel) * h;
        dragYaw += dragVel * h;
      }
      if (Math.abs(dragYaw) < 0.0004 && Math.abs(dragVel) < 0.004) { dragYaw = 0; dragVel = 0; }
    }

    const a = smooth(range(pSmooth, 0, 0.45));    // turn to face the viewer
    const b = smooth(range(pSmooth, 0.38, 0.92)); // dolly into the screen
    const calm = 1 - b;
    const intro = 1 - o;                           // extra spin while the lid opens

    root.rotation.y = lerp(-0.62, 0, a) + intro * -0.35 + (pointer.sx * 0.16 + dragYaw) * calm;
    root.rotation.x = pointer.sy * 0.05 * calm;
    root.updateMatrixWorld(true);

    // screen centre + normal in world space
    screen.getWorldPosition(tmp.C);
    tmp.N.set(0, 0, 1).applyQuaternion(screen.getWorldQuaternion(new THREE.Quaternion())).normalize();

    // framing
    const portrait = camera.aspect < 1;
    const baseDist = Math.max(portrait ? 7.4 : 6.6, fitDistance(portrait ? 1.95 : 2.35));
    tmp.T0.set(0, portrait ? 0.95 : 0.78, 0);
    tmp.P0.set(-baseDist * 0.12, baseDist * 0.42, baseDist * 0.92).add(new THREE.Vector3(0, 0.3, 0)); // high three-quarter
    tmp.P1.set(0, tmp.C.y + baseDist * 0.12, tmp.C.z + baseDist * 0.95);                              // straight on

    const tanV = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const half = Math.max(SCREEN.h / 2, SCREEN.w / 2 / camera.aspect) * (portrait ? 1.0 : 0.965);
    const screenDist = half / tanV;
    const P2 = tmp.C.clone().addScaledVector(tmp.N, screenDist);

    tmp.P.lerpVectors(tmp.P0, tmp.P1, a);
    tmp.T.lerpVectors(tmp.T0, tmp.C, a);
    tmp.P.lerp(P2, b);
    tmp.T.lerp(tmp.C, b);
    camera.position.copy(tmp.P);
    camera.lookAt(tmp.T);

    // screen switches from lock screen to the mini IDE partway in
    screenUI.setMode(pSmooth > 0.3 ? 'ide' : 'lock');
    const animating = screenUI.step(dt);

    return openT < 1 || animating || pSmooth !== p || Math.abs(pointer.x - pointer.sx) > 0.001 ||
      Math.abs(pointer.y - pointer.sy) > 0.001 || dragging || dragYaw !== 0 || dragVel !== 0;
  }

  let firstFrame = true;
  function frame(now) {
    raf = 0;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const moving = update(dt);
    if (moving || dirty) {
      renderer.render(scene, camera);
      dirty = false;
      if (firstFrame) { firstFrame = false; onReady?.(); }
    }
    if (running && visible) raf = requestAnimationFrame(frame);
  }
  function start() { if (!raf && running && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // ------------------------------------------------------------ input
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function screenHit(ev) {
    const r = canvas.getBoundingClientRect();
    ndc.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    raycaster.setFromCamera(ndc, camera);
    const hit = raycaster.intersectObject(screen, false)[0];
    if (!hit || !hit.uv) return null;
    const { W, H } = screenUI.size;
    return { x: hit.uv.x * W, y: (1 - hit.uv.y) * H };
  }
  canvas.addEventListener('pointermove', (ev) => {
    const r = canvas.getBoundingClientRect();
    if (dragging) {
      const now = performance.now();
      const dx = (ev.clientX - lastDragX) / r.width;
      if (Math.abs(ev.clientX - dragStartX) > 6) dragMoved = true;
      dragYaw = clamp(dragYaw + dx * 2.4, -1.2, 1.2);
      const dtMove = Math.max(0.008, (now - lastDragT) / 1000);
      dragVel = clamp((dx * 2.4) / dtMove, -6, 6);          // rad/s, for the release flick
      lastDragX = ev.clientX; lastDragT = now;
    } else if (ev.pointerType === 'mouse') {
      // after a drag, hold the hover tilt at centre until the cursor really moves again
      if (tiltLock && Math.hypot(ev.clientX - tiltLock.x, ev.clientY - tiltLock.y) > 60) tiltLock = null;
      if (!tiltLock) {
        pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
        pointer.y = ((ev.clientY - r.top) / r.height) * 2 - 1;
      }
      const s = screenHit(ev);
      canvas.style.cursor = s && screenUI.pointer(s.x, s.y) ? 'pointer' : 'grab';
      if (!s) screenUI.pointer(-1, -1);
    }
    start();
  });
  canvas.addEventListener('pointerleave', () => { if (!dragging) { pointer.x = pointer.y = 0; screenUI.pointer(-1, -1); start(); } });
  canvas.addEventListener('pointerdown', (ev) => {
    dragging = true; dragMoved = false; dragVel = 0;
    dragStartX = lastDragX = ev.clientX; lastDragT = performance.now();
    pointer.x = pointer.y = 0;                                // no hover tilt while spinning
    // keep receiving move/up events even if the release happens over an overlay or outside the window
    try { canvas.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
    if (ev.pointerType === 'mouse') canvas.style.cursor = 'grabbing';
    start();
  });
  const endDrag = (ev) => {
    if (!dragging) return;
    dragging = false;
    try { canvas.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
    // a stale flick (pointer held still before release) shouldn't throw the laptop
    if (performance.now() - lastDragT > 80) dragVel = 0;
    pointer.x = pointer.y = 0;
    tiltLock = { x: ev.clientX, y: ev.clientY };
    if (ev.pointerType === 'mouse') canvas.style.cursor = 'grab';
    if (!dragMoved && ev.type === 'pointerup') {
      const s = screenHit(ev);
      if (s) screenUI.click(s.x, s.y);
    }
    start();
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  addEventListener('blur', () => endDrag({ pointerId: -1, pointerType: 'mouse', type: 'blur', clientX: 0, clientY: 0 }));

  addEventListener('resize', () => { renderer.setPixelRatio(Math.min(devicePixelRatio, isSmall() ? 1.5 : 2)); resize(); start(); });
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
  document.addEventListener('visibilitychange', () => { visible = !document.hidden; start(); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); onError?.(new Error('WebGL context lost')); });

  resize();
  running = true;
  start();

  return {
    poke() { start(); },
    setTheme(theme) { shadow.material.opacity = theme === 'dark' ? 0.7 : 0.42; dirty = true; start(); },
  };
}
