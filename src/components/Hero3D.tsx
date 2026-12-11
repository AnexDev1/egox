import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import type { Project } from '../data/types';
import { CATEGORY_COLOR } from '../lib/format';
import { ETHIOPIA_RING, project } from '../lib/geo';
import HeroMap from './HeroMap';

// ------------------------------------------------------------------
// Hero scene: Ethiopia as a terraced, low-poly plateau.
// - The country rises in, trees sprout from the highlands outwards,
//   then a pin drops onto every project.
// - Pin height = planting progress. Hover a pin to preview, click to open.
// - Parallax: the camera follows the pointer, and scrolling tilts and
//   sinks the model while the pollen drifts the other way.
//
// Kept light on purpose: about 20 draw calls, no shadow maps, one
// instanced mesh for all trees, capped pixel ratio, and the loop only
// runs while the hero is on screen and the tab is visible. With
// prefers-reduced-motion it draws a still frame.
// ------------------------------------------------------------------

type LL = [number, number]; // lng, lat
const S = 0.36; // world units per projected degree
const HIGHLANDS: LL = [38.7, 9.6];
const LEVELS = [
  { k: 1, h: 0.2, top: '#2e8a58', side: '#14492f' },
  { k: 0.74, h: 0.07, top: '#3a9d66', side: '#1f6141' },
  { k: 0.5, h: 0.07, top: '#4fb378', side: '#2a774d' },
  { k: 0.27, h: 0.07, top: '#74c993', side: '#3a9461' },
];
const TREE_COLORS = ['#1f6b46', '#17583a', '#2a7d50', '#235f3f', '#e9c45a'];
const PARTICLES = 140;

function pip(ring: LL[], lng: number, lat: number) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > lat !== yj > lat && lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The outline shrunk toward the highlands, pulled back inside the border where it pokes out. */
function terrace(k: number): LL[] {
  const ring = ETHIOPIA_RING as LL[];
  if (k === 1) return ring;
  return ring.map(([lng, lat]) => {
    let t = k;
    let p: LL = [HIGHLANDS[0] + (lng - HIGHLANDS[0]) * t, HIGHLANDS[1] + (lat - HIGHLANDS[1]) * t];
    while (t > 0.05 && !pip(ring, p[0], p[1])) {
      t -= 0.04;
      p = [HIGHLANDS[0] + (lng - HIGHLANDS[0]) * t, HIGHLANDS[1] + (lat - HIGHLANDS[1]) * t];
    }
    return p;
  });
}

/** lng/lat to the scene's ground plane (x east, -z north). */
function toXZ(lng: number, lat: number): [number, number] {
  const [x, y] = project(lng, lat, S);
  return [x, -y];
}

function radialTexture(inner: string, outer: string) {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const easeOutCubic = (x: number) => 1 - Math.pow(1 - x, 3);
const easeOutBack = (x: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

export default function Hero3D({ projects }: { projects: Project[] }) {
  const host = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const [webgl] = useState(hasWebGL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || !webgl) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const disposables: { dispose: () => void }[] = [];
    const keep = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };

    // ---------- renderer, scene, camera ----------
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.setClearColor(0x000000, 0);
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    const world = new THREE.Group();
    scene.add(world);

    scene.add(new THREE.HemisphereLight('#e6fbef', '#123a29', 1.9));
    const sun = new THREE.DirectionalLight('#fff1d2', 3.0);
    sun.position.set(-3, 6, 4);
    scene.add(sun);

    // ---------- ground: soft shadow and two faint orbit rings ----------
    const shadow = new THREE.Mesh(
      keep(new THREE.PlaneGeometry(9, 9)),
      keep(new THREE.MeshBasicMaterial({ map: keep(radialTexture('rgba(0,0,0,0.55)', 'rgba(0,0,0,0)')), transparent: true, depthWrite: false })),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.02;
    world.add(shadow);
    [3.5, 4.1].forEach((r, i) => {
      const ring = new THREE.Mesh(
        keep(new THREE.RingGeometry(r, r + 0.012, 128)),
        keep(new THREE.MeshBasicMaterial({ color: '#8fd9ad', transparent: true, opacity: 0.16 - i * 0.06, depthWrite: false })),
      );
      ring.rotation.x = -Math.PI / 2;
      world.add(ring);
    });

    // ---------- the terraced country ----------
    const terraces = LEVELS.map((lv) => ({ ...lv, ring: terrace(lv.k), surface: 0 }));
    let base = 0;
    terraces.forEach((lv, i) => {
      const shape = new THREE.Shape();
      lv.ring.forEach(([lng, lat], j) => {
        const [x, y] = project(lng, lat, S);
        if (j) shape.lineTo(x, y); else shape.moveTo(x, y);
      });
      const bevel = i === 0 ? 0.03 : 0.015;
      const geo = keep(new THREE.ExtrudeGeometry(shape, { depth: lv.h, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2 }));
      geo.rotateX(-Math.PI / 2);
      const mats = [
        keep(new THREE.MeshStandardMaterial({ color: lv.top, roughness: 0.85, flatShading: true })),
        keep(new THREE.MeshStandardMaterial({ color: lv.side, roughness: 0.9, flatShading: true })),
      ];
      const mesh = new THREE.Mesh(geo, mats);
      mesh.position.y = base;
      world.add(mesh);
      base += lv.h + (i === 0 ? bevel : bevel * 0.5);
      lv.surface = base + bevel * 0.5;
    });
    const groundAt = (lng: number, lat: number) => {
      for (let i = terraces.length - 1; i >= 0; i--) if (pip(terraces[i].ring, lng, lat)) return terraces[i].surface;
      return terraces[0].surface;
    };

    // ---------- trees: one instanced mesh ----------
    const rand = rng(20240611);
    const trees: { x: number; y: number; z: number; s: number; h: number; delay: number }[] = [];
    const ring = ETHIOPIA_RING as LL[];
    while (trees.length < 260) {
      const lng = 33 + rand() * 15;
      const lat = 3.4 + rand() * 11.6;
      if (!pip(ring, lng, lat)) continue;
      const arid = lng > 42.3 || (lat > 11.6 && lng > 39.8) || (lat < 5.2 && lng > 38.5);
      if (arid && rand() > 0.12) continue;
      const [x, z] = toXZ(lng, lat);
      const dist = Math.hypot(lng - HIGHLANDS[0], lat - HIGHLANDS[1]);
      trees.push({ x, y: groundAt(lng, lat), z, s: 0.022 + rand() * 0.014, h: 0.07 + rand() * 0.07, delay: 0.7 + dist * 0.09 + rand() * 0.25 });
    }
    const treeGeo = keep(new THREE.ConeGeometry(1, 1, 6));
    treeGeo.translate(0, 0.5, 0);
    const forest = new THREE.InstancedMesh(treeGeo, keep(new THREE.MeshStandardMaterial({ roughness: 0.7, flatShading: true })), trees.length);
    const color = new THREE.Color();
    trees.forEach((_, i) => forest.setColorAt(i, color.set(rand() < 0.06 ? TREE_COLORS[4] : TREE_COLORS[Math.floor(rand() * 4)])));
    world.add(forest);
    const m4 = new THREE.Matrix4();
    const setTrees = (t: number) => {
      let done = true;
      trees.forEach((tr, i) => {
        const g = easeOutBack(clamp01((t - tr.delay) / 0.55));
        if (g < 1) done = false;
        const k = Math.max(g, 0.0001);
        m4.makeScale(tr.s * k, tr.h * k, tr.s * k).setPosition(tr.x, tr.y, tr.z);
        forest.setMatrixAt(i, m4);
      });
      forest.instanceMatrix.needsUpdate = true;
      return done;
    };

    // ---------- project pins ----------
    // Crisp cartographic pins: a lit coloured head with a white outline
    // (a slightly larger back-faced sphere), a thin stem and a small base
    // disc. No glow or additive blending, so they read cleanly on any screen.
    const halo = keep(radialTexture('rgba(255,255,255,1)', 'rgba(255,255,255,0)'));
    const headGeo = keep(new THREE.SphereGeometry(0.052, 24, 16));
    const outlineGeo = keep(new THREE.SphereGeometry(0.066, 24, 16));
    const outlineMat = keep(new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.BackSide }));
    const pickGeo = keep(new THREE.SphereGeometry(0.2, 8, 6));
    const discGeo = keep(new THREE.CircleGeometry(0.03, 32));
    discGeo.rotateX(-Math.PI / 2);
    const rimGeo = keep(new THREE.RingGeometry(0.03, 0.04, 32));
    rimGeo.rotateX(-Math.PI / 2);
    const rimMat = keep(new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }));
    const pickMat = keep(new THREE.MeshBasicMaterial({ visible: false }));
    const pins = projects.map((p, i) => {
      const c = new THREE.Color(CATEGORY_COLOR[p.category]);
      const [x, z] = toXZ(p.lng, p.lat);
      const ground = groundAt(p.lng, p.lat);
      const progress = p.treeTarget > 0 ? Math.min(1, p.treesPlanted / p.treeTarget) : 0.6;
      const height = 0.3 + progress * 0.42;
      const g = new THREE.Group();
      g.position.set(x, ground, z);

      const stemGeo = keep(new THREE.CylinderGeometry(0.0055, 0.0055, height, 6));
      stemGeo.translate(0, height / 2, 0);
      const stemMat = keep(new THREE.MeshBasicMaterial({ color: '#f2f7f4', transparent: true, opacity: 0.75 }));
      const stem = new THREE.Mesh(stemGeo, stemMat);
      const head = new THREE.Mesh(headGeo, keep(new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.05 })));
      head.position.y = height;
      head.add(new THREE.Mesh(outlineGeo, outlineMat));
      const base = new THREE.Group();
      base.position.y = 0.004;
      base.add(new THREE.Mesh(discGeo, keep(new THREE.MeshBasicMaterial({ color: c }))), new THREE.Mesh(rimGeo, rimMat));
      const pick = new THREE.Mesh(pickGeo, pickMat);
      pick.position.y = height;
      pick.userData.index = i;
      g.add(stem, head, base, pick);
      world.add(g);
      return { p, g, stem, stemMat, head, base, pick, height, delay: 1.5 + i * 0.12, phase: i * 0.7, hover: 0 };
    });
    const pickables = pins.map((x) => x.pick);

    // ---------- drifting pollen ----------
    const pos = new Float32Array(PARTICLES * 3);
    const speed = new Float32Array(PARTICLES);
    for (let i = 0; i < PARTICLES; i++) {
      pos[i * 3] = (rand() - 0.5) * 9;
      pos[i * 3 + 1] = rand() * 3;
      pos[i * 3 + 2] = (rand() - 0.5) * 7;
      speed[i] = 0.05 + rand() * 0.12;
    }
    const pGeo = keep(new THREE.BufferGeometry());
    pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pollen = new THREE.Points(pGeo, keep(new THREE.PointsMaterial({ size: 0.035, map: halo, color: '#d9f0e1', transparent: true, opacity: 0.4, depthWrite: false })));
    scene.add(pollen);

    // ---------- layout ----------
    let w = 1, h = 1, desktop = true;
    const camBase = new THREE.Vector3();
    const target = new THREE.Vector3(0, 0.1, 0.15);
    const resize = () => {
      w = el.clientWidth || 1;
      h = el.clientHeight || 1;
      desktop = w > 860;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // On wide screens the model sits in the right half, next to the text.
      if (desktop) camera.setViewOffset(w, h, -w * 0.25, h * 0.04, w, h);
      else camera.clearViewOffset();
      const eff = (desktop ? 0.5 : 0.85) * (w / h);
      const dist = 9.6 * Math.max(1, 1.22 / eff);
      camBase.set(0, dist * 0.6, dist * 0.8);
      camera.updateProjectionMatrix();
      if (!running) draw();
    };

    // ---------- interaction ----------
    const pointer = new THREE.Vector2(-9, -9);
    const look = { x: 0, y: 0, tx: 0, ty: 0 };
    const raycaster = new THREE.Raycaster();
    let hovered = -1;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      if (!reduced) { look.tx = pointer.x; look.ty = pointer.y; }
      if (!running) draw();
    };
    const onLeave = () => { pointer.set(-9, -9); look.tx = 0; look.ty = 0; if (!running) draw(); };
    // Hit-test on the click itself, so a tap works without a hover first.
    const onClick = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      const at = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      raycaster.setFromCamera(at, camera);
      const hit = raycaster.intersectObjects(pickables, false)[0];
      if (hit) navigate(`/projects/${pins[hit.object.userData.index as number].p.id}`);
    };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('click', onClick);

    const pickHover = () => {
      let next = -1;
      if (pointer.x > -2) {
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(pickables, false)[0];
        if (hit) next = hit.object.userData.index as number;
      }
      if (next !== hovered) {
        hovered = next;
        el.style.cursor = hovered >= 0 ? 'pointer' : '';
        const t = tip.current;
        if (t) {
          if (hovered >= 0) {
            const p = pins[hovered].p;
            t.innerHTML = '';
            const b = document.createElement('b'); b.textContent = p.name;
            const s = document.createElement('span'); s.textContent = `${p.category} · ${p.area} · ${p.status}`;
            t.append(b, s);
          }
          t.style.opacity = hovered >= 0 ? '1' : '0';
        }
      }
      if (hovered >= 0 && tip.current) {
        const v = pins[hovered].head.getWorldPosition(new THREE.Vector3()).project(camera);
        tip.current.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px) translate(-50%, calc(-100% - 18px))`;
      }
    };

    // ---------- frame ----------
    const start = performance.now();
    let last = start;
    let treesDone = false;
    const draw = () => {
      const now = performance.now();
      const t = reduced ? 99 : (now - start) / 1000;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      // scroll parallax: 0 at the top, 1 once the hero has scrolled away
      // (desktop only: on phones the model sits below the text, in the flow)
      const sp = reduced || !desktop ? 0 : clamp01(window.scrollY / Math.max(1, h));

      // rise in, then idle sway that follows the pointer a little
      const rise = easeOutCubic(clamp01(t / 1.4));
      look.x += (look.tx - look.x) * (reduced ? 1 : 0.05);
      look.y += (look.ty - look.y) * (reduced ? 1 : 0.05);
      world.position.y = (rise - 1) * 0.7 - sp * 0.9;
      world.rotation.y = (reduced ? 0 : Math.sin(t * 0.18) * 0.1) + look.x * 0.18;
      world.rotation.x = sp * 0.22;
      world.scale.setScalar(0.92 + rise * 0.08);

      camera.position.set(camBase.x + look.x * 0.8, camBase.y + look.y * 0.45, camBase.z);
      camera.lookAt(target);

      if (!treesDone) treesDone = setTrees(t);

      pins.forEach((pin, i) => {
        const drop = easeOutCubic(clamp01((t - pin.delay) / 0.7));
        const bob = reduced ? 0 : Math.sin(t * 1.2 + pin.phase) * 0.008;
        pin.hover += ((i === hovered ? 1 : 0) - pin.hover) * (reduced ? 1 : 0.18);
        pin.head.position.y = pin.height + (1 - drop) * 1.6 + bob + pin.hover * 0.06;
        pin.pick.position.y = pin.head.position.y;
        pin.head.scale.setScalar(Math.max(0.001, drop) * (1 + pin.hover * 0.35));
        pin.stem.scale.y = Math.max(0.001, drop);
        pin.stemMat.opacity = 0.75 + pin.hover * 0.25;
        pin.base.scale.setScalar(Math.max(0.001, drop) * (1 + pin.hover * 0.6));
      });

      if (!reduced) {
        for (let i = 0; i < PARTICLES; i++) {
          let y = pos[i * 3 + 1] + speed[i] * dt;
          if (y > 3) y -= 3;
          pos[i * 3 + 1] = y;
          pos[i * 3] += Math.sin(t * 0.5 + i) * 0.0015;
        }
        pGeo.attributes.position.needsUpdate = true;
      }
      // pollen is closer to the camera, so it moves more on scroll (depth)
      pollen.position.y = sp * 1.6;
      pollen.material.opacity = 0.4 * rise;

      pickHover();
      renderer.render(scene, camera);
    };

    // ---------- loop: only while on screen and the tab is visible ----------
    let running = false;
    let raf = 0;
    let onScreen = true;
    const loop = () => { draw(); raf = requestAnimationFrame(loop); };
    const update = () => {
      const should = !reduced && onScreen && !document.hidden;
      if (should && !running) { running = true; last = performance.now(); raf = requestAnimationFrame(loop); }
      if (!should && running) { running = false; cancelAnimationFrame(raf); }
    };
    const io = new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; update(); });
    io.observe(el);
    document.addEventListener('visibilitychange', update);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    draw();
    setReady(true);
    update();

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', update);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', onClick);
      forest.dispose();
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      el.removeChild(renderer.domElement);
    };
  }, [projects, webgl, navigate]);

  if (!webgl) {
    return <div className="hero-3d flat"><HeroMap projects={projects} /></div>;
  }

  return (
    <div className={`hero-3d${ready ? ' ready' : ''}`} ref={host} role="img"
      aria-label="3D model of Ethiopia with a pin on every sample project. Point at a pin to preview it, click to open it.">
      <div className="hero-tip" ref={tip} />
    </div>
  );
}
