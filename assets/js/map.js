/* ──────────────────────────────────────────────────────────────────────────
   Smart GeoRisk maps (prototype): inline SVG, works offline

   study(el, opts)   The study area: survey coverage (export cable corridor and wind farm block), bathymetry,
                     the composite hazard map, seabed contacts, wrecks, "no data" hatching and the rig position.
                     Pan with drag, zoom with the wheel, a pinch or the buttons. Hover shows WGS 84 and the study grid (EPSG:32631).
                     On a touch screen one finger up or down scrolls the page; across it moves the map, and so do two fingers.
   planner(el, opts) The anchor planner around the rig, in metres on the study grid: survey coverage, hazards,
                     units with their mooring lines and draggable anchors. The page script owns the state.
   utm               WGS 84 ↔ UTM zone 31N (EPSG:32631), as the study grid.

   The geometry is schematic and drawn from a fixed seed, so it is the same on every page and every visit.
   Angular: <app-study-map> and <app-anchor-map> on MapLibre or the ArcGIS JS API; keep the legends and the
   "no data is never low hazard" hatching as they are.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const SG = () => window.SmartGeoRisk;

  /* ── WGS 84 / UTM ────────────────────────────────────────────────────── */
  const A = 6378137, F = 1 / 298.257223563, K0 = 0.9996, E2 = F * (2 - F), EP2 = E2 / (1 - E2);
  const utm = {
    toLatLon(E, N, zone = 31) {
      const x = E - 500000, lon0 = ((zone - 1) * 6 - 177) * Math.PI / 180;
      const mu = N / K0 / (A * (1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256));
      const e1 = (1 - Math.sqrt(1 - E2)) / (1 + Math.sqrt(1 - E2));
      const p = mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * Math.sin(2 * mu) + (21 * e1 * e1 / 16 - 55 * e1 ** 4 / 32) * Math.sin(4 * mu) + (151 * e1 ** 3 / 96) * Math.sin(6 * mu) + (1097 * e1 ** 4 / 512) * Math.sin(8 * mu);
      const n1 = A / Math.sqrt(1 - E2 * Math.sin(p) ** 2), t1 = Math.tan(p) ** 2, c1 = EP2 * Math.cos(p) ** 2;
      const r1 = A * (1 - E2) / (1 - E2 * Math.sin(p) ** 2) ** 1.5, d = x / (n1 * K0);
      const lat = p - (n1 * Math.tan(p) / r1) * (d * d / 2 - (5 + 3 * t1 + 10 * c1 - 4 * c1 * c1 - 9 * EP2) * d ** 4 / 24 + (61 + 90 * t1 + 298 * c1 + 45 * t1 * t1 - 252 * EP2 - 3 * c1 * c1) * d ** 6 / 720);
      const lon = lon0 + (d - (1 + 2 * t1 + c1) * d ** 3 / 6 + (5 - 2 * c1 + 28 * t1 - 3 * c1 * c1 + 8 * EP2 + 24 * t1 * t1) * d ** 5 / 120) / Math.cos(p);
      return [lat * 180 / Math.PI, lon * 180 / Math.PI];
    },
    fromLatLon(latD, lonD, zone = 31) {
      const lat = latD * Math.PI / 180, lon = lonD * Math.PI / 180, lon0 = ((zone - 1) * 6 - 177) * Math.PI / 180;
      const n = A / Math.sqrt(1 - E2 * Math.sin(lat) ** 2), t = Math.tan(lat) ** 2, c = EP2 * Math.cos(lat) ** 2, a = Math.cos(lat) * (lon - lon0);
      const m = A * ((1 - E2 / 4 - 3 * E2 * E2 / 64 - 5 * E2 ** 3 / 256) * lat - (3 * E2 / 8 + 3 * E2 * E2 / 32 + 45 * E2 ** 3 / 1024) * Math.sin(2 * lat) + (15 * E2 * E2 / 256 + 45 * E2 ** 3 / 1024) * Math.sin(4 * lat) - (35 * E2 ** 3 / 3072) * Math.sin(6 * lat));
      return [K0 * n * (a + (1 - t + c) * a ** 3 / 6 + (5 - 18 * t + t * t + 72 * c - 58 * EP2) * a ** 5 / 120) + 500000,
        K0 * (m + n * Math.tan(lat) * (a * a / 2 + (5 - t + 9 * c + 4 * c * c) * a ** 4 / 24 + (61 - 58 * t + t * t + 600 * c - 330 * EP2) * a ** 6 / 720))];
    },
  };

  /* ── Helpers ─────────────────────────────────────────────────────────── */
  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v !== undefined && v !== null) n.setAttribute(k, v);
    parent?.append(n);
    return n;
  };
  const pathOf = (pts, close = true) => `M${pts.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('L')}${close ? 'Z' : ''}`;
  // A smooth closed blob around (cx, cy)
  function blob(cx, cy, rx, ry, rot, r, n = 9) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2, k = 0.72 + r() * 0.5;
      const x = Math.cos(t) * rx * k, y = Math.sin(t) * ry * k;
      pts.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]);
    }
    let d = '';
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      if (i === 0) d += `M${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;
      d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)},${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)},${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return `${d}Z`;
  }
  // Offset a polyline both sides into a closed band
  function band(line, half) {
    const left = [], right = [];
    line.forEach((p, i) => {
      const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)];
      const dx = b[0] - a[0], dy = b[1] - a[1], len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      left.push([p[0] + nx * half, p[1] + ny * half]);
      right.push([p[0] - nx * half, p[1] - ny * half]);
    });
    return [...left, ...right.reverse()];
  }
  function inPoly(pt, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  const fmtLat = (v) => `${Math.abs(v).toFixed(5)}° ${v >= 0 ? 'N' : 'S'}`;
  const fmtLon = (v) => `${Math.abs(v).toFixed(5)}° ${v >= 0 ? 'E' : 'W'}`;

  /* Pan and zoom on the SVG viewBox, drawn once a frame. Returns { vb, toSvg, zoomBy, fit, resize }
     home(): the view that shows everything. fit() glides back to it; resize() keeps the view you made when the box changes size. */
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  function panZoom(svg, home, { minW, maxW, onChange } = {}) {
    const vb = { ...home() };
    let frame = 0, gliding = 0, goal = null, touched = false;   // touched: the view was moved by hand
    const paint = () => { frame = 0; svg.setAttribute('viewBox', `${vb.x} ${vb.y} ${vb.w} ${vb.h}`); onChange?.(vb); };
    const apply = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const stop = () => { cancelAnimationFrame(gliding); goal = null; };
    // The buttons and Fit ease to the new view in 0.2 s
    const glide = (to) => {
      cancelAnimationFrame(gliding);
      goal = to;
      if (still.matches) { Object.assign(vb, to); goal = null; apply(); return; }
      const from = { ...vb }, t0 = performance.now();
      const step = (now) => {
        const t = Math.min(1, Math.max(0, now - t0) / 200), k = 1 - (1 - t) ** 3;
        for (const p of ['x', 'y', 'w', 'h']) vb[p] = from[p] + (to[p] - from[p]) * k;
        paint();
        if (t < 1) gliding = requestAnimationFrame(step); else goal = null;
      };
      gliding = requestAnimationFrame(step);
    };
    const toSvg = (cx, cy) => {
      const r = svg.getBoundingClientRect();
      // preserveAspectRatio meet: work out the scale and offsets the browser uses
      const s = Math.min(r.width / vb.w, r.height / vb.h);
      const ox = (r.width - vb.w * s) / 2, oy = (r.height - vb.h * s) / 2;
      return [vb.x + (cx - r.left - ox) / s, vb.y + (cy - r.top - oy) / s, s];
    };
    // The view after zooming by factor around the point (px, py), which stays where it is
    const zoomed = (v, factor, px, py) => {
      const w = Math.min(maxW, Math.max(minW, v.w * factor)), k = w / v.w;
      return { x: px - (px - v.x) * k, y: py - (py - v.y) * k, w, h: v.h * k };
    };
    const zoomAt = (factor, px, py) => { stop(); touched = true; Object.assign(vb, zoomed(vb, factor, px, py)); apply(); };
    // By how far you scroll, not per event: a trackpad sends many small steps a second, a mouse wheel a few large ones.
    // A pinch on a trackpad arrives as a wheel with ctrlKey, in smaller steps.
    svg.addEventListener('wheel', (e) => {
      e.preventDefault();
      const px = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1);
      const [x, y] = toSvg(e.clientX, e.clientY);
      zoomAt(Math.exp(Math.max(-60, Math.min(60, px)) * (e.ctrlKey ? 0.01 : 0.0023)), x, y);
    }, { passive: false });
    // Safari sends a trackpad pinch as gesture events
    let scale = 1;
    svg.addEventListener('gesturestart', (e) => { e.preventDefault(); scale = e.scale; });
    svg.addEventListener('gesturechange', (e) => {
      e.preventDefault();
      if (pinch) return;                                       // two fingers on a screen: handled below
      const [x, y] = toSvg(e.clientX, e.clientY);
      zoomAt(scale / e.scale, x, y); scale = e.scale;
    });
    // Two fingers: zoom and move, with the map staying under the fingers
    let pinch = null;
    const gap = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1;
    const middle = (t) => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
    svg.addEventListener('touchstart', (e) => {
      if (e.touches.length !== 2) return;
      e.preventDefault();
      stop(); drag = null;
      pinch = { d: gap(e.touches), at: toSvg(...middle(e.touches)) };
    }, { passive: false });
    svg.addEventListener('touchmove', (e) => {
      if (!pinch || e.touches.length !== 2) return;
      e.preventDefault();
      const d = gap(e.touches);
      zoomAt(pinch.d / d, pinch.at[0], pinch.at[1]); pinch.d = d;
      const [x, y] = toSvg(...middle(e.touches));
      vb.x += pinch.at[0] - x; vb.y += pinch.at[1] - y;
    }, { passive: false });
    const lift = (e) => { if (e.touches.length < 2) pinch = null; };
    svg.addEventListener('touchend', lift); svg.addEventListener('touchcancel', lift);
    let drag = null;
    svg.addEventListener('pointerdown', (e) => {
      if (!e.isPrimary) { drag = null; return; }
      if (e.button !== 0 || e.target.closest('[data-drag]')) return;
      stop();
      const [, , s] = toSvg(e.clientX, e.clientY);
      drag = { x: e.clientX, y: e.clientY, vx: vb.x, vy: vb.y, s, moved: false };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!drag || pinch) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = touched = true;
      if (!drag.moved) return;                                 // a click with a shaky hand is still a click
      vb.x = drag.vx - dx / drag.s; vb.y = drag.vy - dy / drag.s; apply();
    });
    const end = () => { if (drag?.moved) svg.dataset.justPanned = '1'; drag = null; setTimeout(() => delete svg.dataset.justPanned, 0); };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    paint();
    return {
      vb, toSvg,
      zoomBy: (f) => { const v = goal || vb; touched = true; glide(zoomed(v, f, v.x + v.w / 2, v.y + v.h / 2)); },
      fit: () => { touched = false; glide(home()); },
      resize: () => {
        stop();
        if (!touched) Object.assign(vb, home());
        else {
          const r = svg.getBoundingClientRect(), h = vb.w * (r.height || 3) / (r.width || 4);
          vb.y += (vb.h - h) / 2; vb.h = h;
        }
        paint();
      },
    };
  }

  // Zoom buttons, scale bar and a coordinate readout over a map
  function chrome(root, { onZoom, onReset, readout = true }) {
    const z = document.createElement('div');
    z.className = 'absolute top-3 right-3 z-10 flex flex-col overflow-hidden rounded-lg border border-ice/10 bg-hull/90 shadow-lg shadow-shade/30 backdrop-blur light:border-ice/15';
    z.innerHTML = [['in', 'Zoom in', '<path d="M12 5v14M5 12h14"/>'], ['out', 'Zoom out', '<path d="M5 12h14"/>'], ['reset', 'Fit the study area', '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>']]
      .map(([k, label, p]) => `<button type="button" data-z="${k}" aria-label="${label}" data-tip="${label}" class="grid size-9 cursor-pointer place-items-center text-ice/75 transition-colors outline-offset-[-2px] hover:bg-ice/[0.08] hover:text-ice focus-visible:outline-2 focus-visible:outline-electric [&+&]:border-t [&+&]:border-ice/10"><svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">${p}</svg></button>`).join('');
    z.addEventListener('click', (e) => {
      const b = e.target.closest('[data-z]'); if (!b) return;
      if (b.dataset.z === 'reset') onReset(); else onZoom(b.dataset.z === 'in' ? 1 / 1.4 : 1.4);
    });
    root.append(z);
    const bottom = document.createElement('div');
    bottom.className = 'pointer-events-none absolute right-3 bottom-3 left-3 z-10 flex items-end justify-between gap-3';
    bottom.innerHTML = `<div class="rounded-md bg-hull/85 px-2 py-1 font-mono text-[11px] text-ice/80 shadow backdrop-blur" data-scale><div class="h-1 border-x border-b border-current" data-scale-bar></div><span data-scale-label></span></div>
      ${readout ? '<div class="hidden min-w-0 truncate rounded-md bg-hull/85 px-2 py-1 font-mono text-[11px] text-ice/75 shadow backdrop-blur md:block" data-readout>WGS 84 display · EPSG:32631 analysis</div>' : ''}`;
    root.append(bottom);
    return {
      scale(metresPerPx) {
        const target = metresPerPx * 90;
        const nice = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000].find((v) => v >= target * 0.6) || 20000;
        bottom.querySelector('[data-scale-bar]').style.width = `${Math.round(nice / metresPerPx)}px`;
        bottom.querySelector('[data-scale-label]').textContent = nice >= 1000 ? `${nice / 1000} km` : `${nice} m`;
      },
      readout(text) { const r = bottom.querySelector('[data-readout]'); if (r) r.textContent = text; },
    };
  }

  const watermarkOn = (root) => {   // the word is also in the study bar, so screen readers skip this one
    const w = document.createElement('div'); w.className = 'watermark'; w.setAttribute('aria-hidden', 'true'); w.innerHTML = '<span>Illustrative</span>'; root.append(w);
  };

  // Keep the "no data" hatching at the same size on screen at every zoom
  function scaleHatch(svg, unitsPerPx) {
    const p = svg.querySelector('#sgr-hatch'); if (!p) return;
    const size = 7 * unitsPerPx;
    p.setAttribute('width', size); p.setAttribute('height', size);
    const l = p.querySelector('line'); l.setAttribute('y2', size); l.setAttribute('stroke-width', 1.1 * unitsPerPx);
  }

  function defs(svg) {
    const d = el('defs', {}, svg);
    const hatch = el('pattern', { id: 'sgr-hatch', width: 8, height: 8, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, d);
    el('line', { x1: 0, y1: 0, x2: 0, y2: 8, stroke: 'currentColor', 'stroke-width': 1.2, 'stroke-opacity': 0.35 }, hatch);
    const g = el('linearGradient', { id: 'sgr-bathy', x1: '0', y1: '1', x2: '1', y2: '0' }, d);
    el('stop', { offset: '0', 'stop-color': '#3FB8C9' }, g);
    el('stop', { offset: '0.55', 'stop-color': '#2187B0' }, g);
    el('stop', { offset: '1', 'stop-color': '#1B4F86' }, g);
    return d;
  }

  /* ── The study area ──────────────────────────────────────────────────── */
  // Projection: equirectangular around 53.1° N, 1587 px per degree of latitude (≈ 70 m per px)
  const K = 1587, COS = Math.cos(53.1 * Math.PI / 180), LON0 = 0.7, LAT0 = 53.36;
  const P = (lon, lat) => [(lon - LON0) * K * COS, (LAT0 - lat) * K];
  const unP = (x, y) => [LON0 + x / (K * COS), LAT0 - y / K];
  const M_PER_UNIT = 111000 / K;

  const COAST = [[0.6, 52.955], [0.7, 52.957], [0.76, 52.972], [0.85, 52.968], [0.92, 52.975], [0.97, 52.986], [1.0, 52.975], [1.03, 52.962], [1.1, 52.952], [1.14, 52.946], [1.21, 52.942], [1.3, 52.931], [1.38, 52.905], [1.43, 52.882], [1.49, 52.85], [1.53, 52.827], [1.59, 52.79], [1.7, 52.7]];
  const TOWNS = [['Wells-next-the-Sea', 0.851, 52.953], ['Blakeney', 1.02, 52.955], ['Sheringham', 1.212, 52.94], ['Cromer', 1.301, 52.928], ['Mundesley', 1.437, 52.876]];
  // Export cable corridor (landfall near Weybourne → the wind farm block) and the block itself
  const CORRIDOR = [[1.135, 52.946], [1.17, 52.99], [1.205, 53.04], [1.25, 53.09], [1.29401, 53.13592], [1.322, 53.172], [1.345, 53.205]];
  const BLOCK = [[1.305, 53.232], [1.372, 53.302], [1.478, 53.268], [1.41, 53.198]];
  const AREA = [[1.09, 52.93], [1.51, 53.322]]; // study area (dashed)
  const RIG = [1.29401, 53.13592];

  function studyGeometry() {
    const r = rng(20261027);
    const corridor = CORRIDOR.map(([lo, la]) => P(lo, la));
    const cov = band(corridor, 7.5); // ≈ 525 m each side
    const block = BLOCK.map(([lo, la]) => P(lo, la));
    const bb = block.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
    const inside = (pt) => inPoly(pt, block) || inPoly(pt, cov);
    const randIn = (poly, box) => { for (let i = 0; i < 200; i++) { const p = [box[0] + r() * (box[2] - box[0]), box[1] + r() * (box[3] - box[1])]; if (inPoly(p, poly)) return p; } return [box[0], box[1]]; };
    const along = (t) => { // a point along the corridor, t in 0..1
      const seg = t * (corridor.length - 1), i = Math.min(corridor.length - 2, Math.floor(seg)), f = seg - i;
      return [corridor[i][0] + (corridor[i + 1][0] - corridor[i][0]) * f, corridor[i][1] + (corridor[i + 1][1] - corridor[i][1]) * f];
    };
    // Sand-wave crests: wavy lines across the block, running NW–SE
    const crests = [];
    const dir = Math.atan2(block[1][1] - block[0][1], block[1][0] - block[0][0]);
    for (let i = 0; i < 26; i++) {
      const t = 0.08 + (i / 25) * 0.84;
      const a = [block[0][0] + (block[3][0] - block[0][0]) * t, block[0][1] + (block[3][1] - block[0][1]) * t];
      const pts = [];
      for (let k = 0; k <= 14; k++) {
        const s = k / 14, w = Math.sin(s * Math.PI * 3 + i) * 2.2;
        pts.push([a[0] + Math.cos(dir) * s * 135 + Math.cos(dir + Math.PI / 2) * w, a[1] + Math.sin(dir) * s * 135 + Math.sin(dir + Math.PI / 2) * w]);
      }
      crests.push(pts.filter((p) => inPoly(p, block)));
    }
    for (let i = 0; i < 18; i++) { // a few crests along the corridor too
      const c = along(0.18 + r() * 0.72), a = r() * Math.PI;
      crests.push([[c[0] - Math.cos(a) * 6, c[1] - Math.sin(a) * 6], [c[0] + Math.cos(a) * 6, c[1] + Math.sin(a) * 6]]);
    }
    const dunesML = Array.from({ length: 9 }, () => { const c = randIn(block, bb); return { d: blob(c[0], c[1], 9 + r() * 6, 4 + r() * 2, dir, r), c }; });
    const dunesVL = Array.from({ length: 4 }, () => { const c = randIn(block, bb); return { d: blob(c[0], c[1], 14 + r() * 6, 6 + r() * 2, dir, r), c }; });
    const rough = Array.from({ length: 5 }, (_, i) => { const c = i < 3 ? along(0.25 + r() * 0.6) : randIn(block, bb); return { d: blob(c[0], c[1], 5 + r() * 3, 4 + r() * 2, r() * 3, r), c }; });
    const mounds = Array.from({ length: 36 }, (_, i) => { const c = i < 14 ? along(0.06 + r() * 0.9) : randIn(block, bb); return { d: blob(c[0] + (i < 14 ? (r() - 0.5) * 8 : 0), c[1], 2.4 + r() * 1.6, 2 + r() * 1.4, r() * 3, r, 7), c }; });
    const contacts = Array.from({ length: 70 }, (_, i) => i < 40 ? along(r()).map((v, k) => v + (r() - 0.5) * (k ? 10 : 10)) : randIn(block, bb)).filter(inside);
    const wrecks = [along(0.42), along(0.78), randIn(block, bb)].map((c, i) => [c[0] + (i === 0 ? 4 : -3), c[1]]);
    const slope = Array.from({ length: 22 }, () => { const c = r() < 0.5 ? along(r()) : randIn(block, bb); return { d: blob(c[0], c[1], 6 + r() * 10, 4 + r() * 6, r() * 3, r), v: r() }; });
    const sediment = Array.from({ length: 10 }, () => { const c = r() < 0.4 ? along(r()) : randIn(block, bb); return { d: blob(c[0], c[1], 18 + r() * 20, 10 + r() * 12, r() * 3, r), v: r() }; });
    const profiles = Array.from({ length: 16 }, (_, i) => { const c = along(i / 15); return [[c[0] - 9, c[1] + 6], [c[0] + 9, c[1] - 6]]; });
    const linear = [[along(0.3), along(0.55)].map((p, k) => [p[0] + (k ? 5 : -4), p[1]]), [along(0.6), along(0.95)].map((p, k) => [p[0] - 5, p[1] + (k ? -2 : 3)])];
    return { corridor, cov, block, crests, dunesML, dunesVL, rough, mounds, contacts, wrecks, slope, sediment, profiles, linear };
  }

  const SEDIMENT = ['#B99B6B', '#8F7F63', '#C7B28C', '#7D8C7A'];
  const SLOPE = ['#F2C94C', '#FF9142', '#FF5A6E'];

  function study(root, { layers = {}, onPick, showRig = true, watermark = true, interactive = true, fitTo = 'area' } = {}) {
    root.classList.add('sgr-map', 'relative', 'overflow-hidden');
    root.style.background = 'var(--map-sea)';
    const svg = el('svg', { role: 'img', 'aria-label': 'Map of the study area: the export cable corridor and the wind farm block', preserveAspectRatio: 'xMidYMid meet' });
    svg.style.color = 'var(--color-ice)';
    root.append(svg);
    defs(svg);
    const G = studyGeometry();
    const on = { bathymetry: true, hazards: true, shallow: true, instability: true, bedforms: true, contacts: true, wrecks: true, coverage: true, gaps: true, slope: false, sediment: false, profiles: false, linear: false, ...layers };
    const g = (id) => el('g', { 'data-layer': id }, svg);

    // Land and coast
    const landPts = [...COAST.map(([lo, la]) => P(lo, la)), P(1.75, 52.6), P(0.6, 52.6)];
    el('path', { d: pathOf(landPts), fill: 'var(--map-land)', stroke: 'var(--map-land-line)', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, svg);
    const labels = el('g', { 'font-size': 11, fill: 'var(--map-label)', 'font-family': 'Archivo, sans-serif' }, svg);
    TOWNS.forEach(([name, lo, la]) => { const [x, y] = P(lo, la); el('circle', { cx: x, cy: y, r: 1.8, fill: 'var(--map-label)' }, labels); const t = el('text', { x: x + 4, y: y + 12 }, labels); t.textContent = name; });
    const townNames = [...labels.querySelectorAll('text')];

    // No data inside the study area: hatched (even-odd: the area minus the coverage)
    const [a0, a1] = [P(AREA[0][0], AREA[1][1]), P(AREA[1][0], AREA[0][1])];
    const areaRect = `M${a0[0]},${a0[1]}H${a1[0]}V${a1[1]}H${a0[0]}Z`;
    const gGaps = g('gaps');
    el('path', { d: `${areaRect}${pathOf(G.cov)}${pathOf(G.block)}`, 'fill-rule': 'evenodd', class: 'nodata', opacity: 0.55 }, gGaps);

    // Clip to coverage
    const clip = el('clipPath', { id: 'sgr-cov' }, svg.querySelector('defs'));
    el('path', { d: pathOf(G.cov) }, clip); el('path', { d: pathOf(G.block) }, clip);

    const gBathy = g('bathymetry');
    el('path', { d: `${pathOf(G.cov)}${pathOf(G.block)}`, fill: 'url(#sgr-bathy)', opacity: 0.85 }, gBathy);

    const gSed = g('sediment'); gSed.setAttribute('clip-path', 'url(#sgr-cov)');
    G.sediment.forEach((s, i) => el('path', { d: s.d, fill: SEDIMENT[i % 4], opacity: 0.75 }, gSed));
    const gSlope = g('slope'); gSlope.setAttribute('clip-path', 'url(#sgr-cov)');
    G.slope.forEach((s) => el('path', { d: s.d, fill: SLOPE[s.v < 0.6 ? 0 : s.v < 0.88 ? 1 : 2], opacity: 0.7 }, gSlope));

    // Hazards: what is there and how severe (sequential amber scale)
    const gHaz = g('hazards'); gHaz.setAttribute('clip-path', 'url(#sgr-cov)');
    const gBed = el('g', { 'data-layer': 'bedforms', 'data-hazard': 'dune-crest' }, gHaz);
    G.crests.forEach((c) => c.length > 1 && el('path', { d: pathOf(c, false), fill: 'none', stroke: 'var(--color-risk-medium)', 'stroke-width': 1.6, 'stroke-linecap': 'round' }, gBed));
    const gInst = el('g', { 'data-layer': 'instability' }, gHaz);
    const gML = el('g', { 'data-hazard': 'dunes-ml' }, gInst); G.dunesML.forEach((x) => el('path', { d: x.d, fill: 'var(--color-risk-high)', opacity: 0.85 }, gML));
    const gVL = el('g', { 'data-hazard': 'dunes-vl' }, gInst); G.dunesVL.forEach((x) => el('path', { d: x.d, fill: 'var(--color-risk-critical)', opacity: 0.85 }, gVL));
    const gSh = el('g', { 'data-layer': 'shallow' }, gHaz);
    const gRough = el('g', { 'data-hazard': 'rough' }, gSh); G.rough.forEach((x) => el('path', { d: x.d, fill: 'var(--color-risk-high)', opacity: 0.85, stroke: 'var(--color-risk-high)', 'stroke-dasharray': '2 2' }, gRough));
    const gMnd = el('g', { 'data-hazard': 'mounds' }, gSh); G.mounds.forEach((x) => el('path', { d: x.d, fill: 'var(--color-risk-high)', opacity: 0.9 }, gMnd));
    [...gHaz.querySelectorAll('[data-hazard]')].forEach((h) => { h.style.cursor = onPick ? 'pointer' : ''; h.style.transition = 'opacity .2s'; });

    const gCon = g('contacts');
    G.contacts.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 1.1, fill: 'var(--color-ice)', opacity: 0.75 }, gCon));
    const gWr = g('wrecks');
    G.wrecks.forEach(([x, y]) => el('circle', { cx: x, cy: y, r: 2.6, fill: 'none', stroke: 'var(--color-alert)', 'stroke-width': 1.2, 'stroke-dasharray': '2 1.5', 'vector-effect': 'non-scaling-stroke' }, gWr));
    const gPro = g('profiles');
    G.profiles.forEach((p) => el('path', { d: pathOf(p, false), stroke: 'var(--color-ice)', 'stroke-opacity': 0.45, 'stroke-width': 0.6 }, gPro));
    const gLin = g('linear');
    G.linear.forEach((p) => el('path', { d: pathOf(p, false), fill: 'none', stroke: 'var(--color-mist)', 'stroke-width': 1.4, 'stroke-dasharray': '5 3', 'vector-effect': 'non-scaling-stroke' }, gLin));

    const gCov = g('coverage');
    [G.cov, G.block].forEach((poly) => el('path', { d: pathOf(poly), fill: 'none', stroke: 'var(--color-ice)', 'stroke-opacity': 0.55, 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, gCov));

    // Study area outline and the rig position
    el('path', { d: areaRect, fill: 'none', stroke: 'var(--color-electric)', 'stroke-width': 1.2, 'stroke-dasharray': '6 4', 'vector-effect': 'non-scaling-stroke' }, svg);
    if (showRig) {
      const [rx, ry] = P(...RIG);
      const gr = el('g', { 'data-layer': 'pattern', transform: `translate(${rx} ${ry})` }, svg);
      for (let i = 0; i < 8; i++) { const t = (22.5 + i * 45) * Math.PI / 180; el('line', { x1: 0, y1: 0, x2: Math.sin(t) * 15, y2: -Math.cos(t) * 15, stroke: 'var(--color-electric)', 'stroke-width': 1.4, 'vector-effect': 'non-scaling-stroke' }, gr); el('circle', { cx: Math.sin(t) * 15, cy: -Math.cos(t) * 15, r: 1.8, fill: 'var(--color-electric)' }, gr); }
      el('rect', { x: -3, y: -3, width: 6, height: 6, rx: 1, fill: 'var(--color-abyss)', stroke: 'var(--color-electric)', 'stroke-width': 1.4, 'vector-effect': 'non-scaling-stroke' }, gr);
    }

    if (watermark) watermarkOn(root);

    // Layers on / off
    const setLayer = (id, v) => { on[id] = v; svg.querySelectorAll(`[data-layer="${id}"]`).forEach((n) => { n.style.display = v ? '' : 'none'; }); };
    Object.keys(on).forEach((id) => setLayer(id, on[id]));

    // View
    const fit = () => {
      const pad = 0.06;
      const [x0, y0] = fitTo === 'rig' ? P(RIG[0] - 0.06, RIG[1] + 0.035) : a0;
      const [x1, y1] = fitTo === 'rig' ? P(RIG[0] + 0.06, RIG[1] - 0.035) : a1;
      const w = (x1 - x0) * (1 + pad * 2), h = (y1 - y0) * (1 + pad * 2);
      const r = root.getBoundingClientRect(), ar = (r.width || 4) / (r.height || 3);
      const W = Math.max(w, h * ar), H = W / ar;
      return { x: (x0 + x1) / 2 - W / 2, y: (y0 + y1) / 2 - H / 2, w: W, h: H };
    };
    let ui = null;
    const pz = panZoom(svg, fit, { minW: 30, maxW: 1400, onChange: (vb) => {
      const upp = vb.w / Math.max(1, root.getBoundingClientRect().width);
      ui?.scale(upp * M_PER_UNIT); scaleHatch(svg, upp);
      // Town names: never larger than 12 px on screen, and left out where they would be too small to read
      labels.setAttribute('font-size', Math.min(11, 12 * upp).toFixed(2));
      townNames.forEach((t) => { t.style.display = 11 / upp < 9 ? 'none' : ''; });
    } });
    if (interactive) {
      svg.style.touchAction = 'pan-y';   // one finger up or down scrolls the page, so the map never holds it back
      ui = chrome(root, { onZoom: (f) => pz.zoomBy(f), onReset: () => pz.fit() });
      ui.scale((pz.vb.w / Math.max(1, root.getBoundingClientRect().width)) * M_PER_UNIT);
      svg.addEventListener('pointermove', (e) => {
        const [x, y] = pz.toSvg(e.clientX, e.clientY);
        const [lon, lat] = unP(x, y);
        const [E, N] = utm.fromLatLon(lat, lon);
        ui.readout(`${fmtLat(lat)} ${fmtLon(lon)} · E ${E.toFixed(0)} N ${N.toFixed(0)} (EPSG:32631)`);
      });
      svg.classList.add('grab');
    } else {
      svg.style.pointerEvents = 'none';
    }
    new ResizeObserver(() => pz.resize()).observe(root);

    svg.addEventListener('click', (e) => {
      if (svg.dataset.justPanned) return;
      const h = e.target.closest('[data-hazard]');
      onPick?.(h ? h.dataset.hazard : null);
    });

    return {
      setLayer,
      highlight(type) {
        gHaz.querySelectorAll('[data-hazard]').forEach((h) => { h.style.opacity = !type || h.dataset.hazard === type ? '1' : '0.15'; });
      },
      fit: () => pz.fit(),
    };
  }

  /* ── The anchor planner (metres on the study grid) ───────────────────── */
  // Corridor direction near the rig, from the corridor's own vertices
  const corridorAxis = () => {
    const [e1, n1] = utm.fromLatLon(CORRIDOR[3][1], CORRIDOR[3][0]);
    const [e2, n2] = utm.fromLatLon(CORRIDOR[5][1], CORRIDOR[5][0]);
    return Math.atan2(e2 - e1, n2 - n1); // bearing in radians
  };

  function plannerGeometry(c) {
    const r = rng(53135);
    const brg = corridorAxis();
    const ux = Math.sin(brg), uy = Math.cos(brg); // along the corridor (east, north)
    const half = 525;
    const cov = [[-9000, -half], [9000, -half], [9000, half], [-9000, half]].map(([s, t]) => [c.e + ux * s + uy * t, c.n + uy * s - ux * t]);
    // Hazard features near the rig: crests across the corridor, two mounds and a rough patch
    const hazards = [];
    for (let i = -6; i <= 7; i++) {
      const s = i * 260 + (r() - 0.5) * 80, len = 420 + r() * 260;
      const ang = brg + Math.PI / 2 + (r() - 0.5) * 0.4;
      const cx = c.e + ux * s, cy = c.n + uy * s;
      hazards.push({ kind: 'crest', type: 'dune-crest', label: 'Sand-wave crest', pts: [[cx - Math.sin(ang) * len / 2, cy - Math.cos(ang) * len / 2], [cx + Math.sin(ang) * len / 2, cy + Math.cos(ang) * len / 2]] });
    }
    [[-620, 140, 'mounds', 'Seabed mound'], [1480, -120, 'mounds', 'Seabed mound'], [380, 260, 'rough', 'Rough ground']].forEach(([s, t, type, label]) => {
      hazards.push({ kind: 'patch', type, label, c: [c.e + ux * s + uy * t, c.n + uy * s - ux * t], rx: type === 'rough' ? 110 : 70, ry: type === 'rough' ? 70 : 50 });
    });
    return { brg, cov, hazards, half };
  }

  // Shortest distance from a point to the hazard features (metres)
  function distToHazards(pt, hazards) {
    let best = { d: Infinity, h: null };
    hazards.forEach((h) => {
      let d;
      if (h.kind === 'crest') {
        const [a, b] = h.pts, dx = b[0] - a[0], dy = b[1] - a[1];
        const t = Math.max(0, Math.min(1, ((pt[0] - a[0]) * dx + (pt[1] - a[1]) * dy) / (dx * dx + dy * dy)));
        d = Math.hypot(pt[0] - (a[0] + dx * t), pt[1] - (a[1] + dy * t));
      } else d = Math.max(0, Math.hypot(pt[0] - h.c[0], pt[1] - h.c[1]) - Math.min(h.rx, h.ry));
      if (d < best.d) best = { d, h };
    });
    return best;
  }

  const segX = (p1, p2, p3, p4) => {
    const d = (p2[0] - p1[0]) * (p4[1] - p3[1]) - (p2[1] - p1[1]) * (p4[0] - p3[0]);
    if (!d) return false;
    const u = ((p3[0] - p1[0]) * (p4[1] - p3[1]) - (p3[1] - p1[1]) * (p4[0] - p3[0])) / d;
    const v = ((p3[0] - p1[0]) * (p2[1] - p1[1]) - (p3[1] - p1[1]) * (p2[0] - p1[0])) / d;
    return u > 0 && u < 1 && v > 0 && v < 1;
  };

  /* Work out every line's geometry and status. state.units: [{ id, name, centre: { e, n }, anchors: [{ id, fairlead, e, n }] }] */
  function assess(state, geo) {
    const lines = [];
    state.units.forEach((u, ui) => u.anchors.forEach((a, ai) => {
      // The fairlead is fixed on the hull (fx, fy: metres from the unit centre); radial at 57 m if not given
      let fx = a.fx, fy = a.fy;
      if (fx === undefined) {
        const t0 = Math.atan2(a.e - u.centre.e, a.n - u.centre.n);
        fx = Math.sin(t0) * 57; fy = Math.cos(t0) * 57;
      }
      const f = [u.centre.e + fx, u.centre.n + fy];
      const bearing = (Math.atan2(a.e - f[0], a.n - f[1]) * 180 / Math.PI + 360) % 360;
      lines.push({ ui, ai, unit: u, anchor: a, fairlead: f, bearing, length: Math.hypot(a.e - f[0], a.n - f[1]) });
    }));
    lines.forEach((L) => {
      const conflictWith = lines.find((o) => o.ui !== L.ui && (segX(L.fairlead, [L.anchor.e, L.anchor.n], o.fairlead, [o.anchor.e, o.anchor.n]) || Math.hypot(L.anchor.e - o.anchor.e, L.anchor.n - o.anchor.n) < 150));
      const inCov = inPoly([L.anchor.e, L.anchor.n], geo.cov);
      const near = distToHazards([L.anchor.e, L.anchor.n], geo.hazards);
      L.near = near;
      if (conflictWith) { L.status = 'conflict'; L.reason = `Crosses ${conflictWith.unit.id} line ${conflictWith.anchor.id}`; }
      else if (!inCov) { L.status = 'no-survey'; L.reason = 'Outside survey coverage (EX-OF-6 unknown)'; }
      else { L.status = 'nodata'; L.reason = 'Pipelines and cables missing (EX-OF-1, EX-OF-2 unknown)'; }
    });
    return lines;
  }

  function planner(root, { state, onMove, onSelect, onCommit, readonly = false }) {
    root.classList.add('sgr-map', 'relative', 'overflow-hidden');
    root.style.background = 'var(--map-sea)';
    const c = SG().DATA.rigCentre;
    const geo = plannerGeometry(c);
    const X = (e) => e - c.e, Y = (n) => c.n - n;
    const svg = el('svg', { role: 'application', 'aria-label': 'Anchor plan map. Select an anchor and use the arrow keys to move it 10 m, or drag it.', preserveAspectRatio: 'xMidYMid meet' });
    svg.style.color = 'var(--color-ice)';
    root.append(svg);
    defs(svg);
    el('rect', { x: -20000, y: -20000, width: 40000, height: 40000, class: 'nodata', opacity: 0.5 }, svg);
    el('path', { d: pathOf(geo.cov.map(([e, n]) => [X(e), Y(n)])), fill: 'url(#sgr-bathy)', opacity: 0.85 }, svg);
    // 5 m contours across the corridor (schematic)
    const contours = el('g', { opacity: 0.25 }, svg);
    for (let i = -14; i <= 14; i++) {
      const s = i * 300, ux = Math.sin(geo.brg), uy = Math.cos(geo.brg);
      const p1 = [c.e + ux * s + uy * geo.half, c.n + uy * s - ux * geo.half], p2 = [c.e + ux * (s + 120) - uy * geo.half, c.n + uy * (s + 120) + ux * geo.half];
      el('path', { d: pathOf([[X(p1[0]), Y(p1[1])], [X(p2[0]), Y(p2[1])]], false), stroke: 'var(--color-ice)', 'stroke-width': 1, 'vector-effect': 'non-scaling-stroke' }, contours);
    }
    const gh = el('g', {}, svg);
    geo.hazards.forEach((h) => {
      if (h.kind === 'crest') el('path', { d: pathOf(h.pts.map(([e, n]) => [X(e), Y(n)]), false), stroke: 'var(--color-risk-medium)', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.8 }, gh);
      else el('ellipse', { cx: X(h.c[0]), cy: Y(h.c[1]), rx: h.rx, ry: h.ry, fill: 'var(--color-risk-high)', opacity: 0.85, transform: `rotate(${geo.brg * 180 / Math.PI} ${X(h.c[0])} ${Y(h.c[1])})` }, gh);
    });
    const layer = el('g', {}, svg);
    watermarkOn(root);

    let current = state, lines = [], selected = null, upp = 4;
    const COLOR = { conflict: 'var(--color-alert)', clear: 'var(--color-ok)', nodata: 'var(--color-ice)', 'no-survey': 'var(--color-ice)' };

    function draw() {
      lines = assess(current, geo);
      layer.replaceChildren();
      // Drag corridors and lines
      lines.forEach((L) => {
        const t = L.bearing * Math.PI / 180, ax = X(L.anchor.e), ay = Y(L.anchor.n);
        const back = [ax - Math.sin(t) * 160, ay + Math.cos(t) * 160];
        el('path', { d: pathOf([[back[0] + Math.cos(t) * 22, back[1] + Math.sin(t) * 22], [ax + Math.cos(t) * 22, ay + Math.sin(t) * 22], [ax - Math.cos(t) * 22, ay - Math.sin(t) * 22], [back[0] - Math.cos(t) * 22, back[1] - Math.sin(t) * 22]]), fill: 'var(--color-electric)', opacity: 0.14 }, layer);
        el('line', { x1: X(L.fairlead[0]), y1: Y(L.fairlead[1]), x2: ax, y2: ay, stroke: COLOR[L.status], 'stroke-width': L.status === 'conflict' ? 2.5 : 1.8, 'stroke-dasharray': L.status === 'conflict' || L.status === 'clear' ? null : '6 4', 'stroke-opacity': L.status === 'conflict' ? 1 : 0.85, 'vector-effect': 'non-scaling-stroke' }, layer);
      });
      // Units: drawn to scale, but never smaller than 30 px across
      current.units.forEach((u, ui) => {
        const g = el('g', { transform: `translate(${X(u.centre.e)} ${Y(u.centre.n)})` }, layer);
        const k = Math.max(1, (30 * upp) / 105);
        el('rect', { x: -52.5 * k, y: -39 * k, width: 105 * k, height: 78 * k, rx: 6 * k, fill: 'var(--color-hull)', stroke: ui === selected?.ui ? 'var(--color-electric)' : 'var(--color-ice)', 'stroke-width': 2, 'vector-effect': 'non-scaling-stroke' }, g);
        const t = el('text', { x: 0, y: -39 * k - 6 * upp, 'text-anchor': 'middle', 'font-size': 11 * upp, 'font-weight': 600, fill: 'var(--color-ice)', 'font-family': 'JetBrains Mono, monospace', 'paint-order': 'stroke', stroke: 'var(--color-abyss)', 'stroke-width': 3 * upp }, g); t.textContent = u.id;
      });
      // Anchors (draggable): a constant 26 px on screen
      lines.forEach((L) => {
        const sel = selected && selected.ui === L.ui && selected.ai === L.ai;
        const g = el('g', { class: readonly ? '' : 'anchor-handle', 'data-drag': '', tabindex: readonly ? null : 0, role: 'button', 'aria-label': `${L.unit.id} anchor ${L.anchor.id}, ${SG().STATUS[L.status][0]}`, transform: `translate(${X(L.anchor.e)} ${Y(L.anchor.n)})` }, layer);
        g.dataset.ui = L.ui; g.dataset.ai = L.ai;
        el('circle', { r: 20 * upp, fill: 'transparent' }, g);
        el('circle', { class: 'ring', r: 13 * upp, fill: 'var(--color-abyss)', stroke: sel ? 'var(--color-electric)' : COLOR[L.status], 'stroke-width': sel ? 3 : 1.8, 'stroke-dasharray': L.status === 'nodata' || L.status === 'no-survey' ? '4 3' : null, 'vector-effect': 'non-scaling-stroke' }, g);
        const t = el('text', { y: 3.8 * upp, 'text-anchor': 'middle', 'font-size': 10.5 * upp, 'font-weight': 600, fill: 'var(--color-ice)', 'font-family': 'JetBrains Mono, monospace' }, g); t.textContent = L.anchor.id;
      });
    }

    // Drag anchors (pointer) and nudge them (arrow keys)
    let dragging = null;
    svg.addEventListener('pointerdown', (e) => {
      const h = e.target.closest('[data-drag]');
      if (!h || readonly) { if (h) select(+h.dataset.ui, +h.dataset.ai); return; }
      e.stopPropagation();
      select(+h.dataset.ui, +h.dataset.ai);
      dragging = { ui: +h.dataset.ui, ai: +h.dataset.ai, moved: false };
      svg.setPointerCapture(e.pointerId);
    });
    svg.addEventListener('pointermove', (e) => {
      if (!dragging) {
        const [x, y] = pz.toSvg(e.clientX, e.clientY);
        const [lat, lon] = utm.toLatLon(c.e + x, c.n - y);
        ui.readout(`${fmtLat(lat)} ${fmtLon(lon)} · E ${(c.e + x).toFixed(1)} N ${(c.n - y).toFixed(1)} (EPSG:32631)`);
        return;
      }
      const [x, y] = pz.toSvg(e.clientX, e.clientY);
      dragging.moved = true;
      onMove?.(dragging.ui, dragging.ai, c.e + x, c.n - y, false);
    });
    // On a touch screen, dragging an anchor never scrolls the page
    svg.addEventListener('touchstart', (e) => { if (dragging) e.preventDefault(); }, { passive: false });
    const end = () => { if (dragging?.moved) onCommit?.(); dragging = null; };
    svg.addEventListener('pointerup', end); svg.addEventListener('pointercancel', end);
    svg.addEventListener('keydown', (e) => {
      const h = e.target.closest('[data-drag]');
      if (!h || readonly) return;
      const d = { ArrowUp: [0, 10], ArrowDown: [0, -10], ArrowLeft: [-10, 0], ArrowRight: [10, 0] }[e.key];
      if (!d) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); select(+h.dataset.ui, +h.dataset.ai); } return; }
      e.preventDefault();
      const a = current.units[+h.dataset.ui].anchors[+h.dataset.ai];
      onMove?.(+h.dataset.ui, +h.dataset.ai, a.e + d[0], a.n + d[1], true);
      onCommit?.();
      requestAnimationFrame(() => svg.querySelector(`[data-ui="${h.dataset.ui}"][data-ai="${h.dataset.ai}"]`)?.focus());
    });
    function select(uiIdx, aiIdx) { selected = { ui: uiIdx, ai: aiIdx }; draw(); onSelect?.(uiIdx, aiIdx); }

    const fit = () => {
      // Fit every anchor of every unit, with a margin. In a narrow box they also stay clear of the zoom buttons (56 px)
      const r = root.getBoundingClientRect(), ar = (r.width || 4) / (r.height || 3), free = r.width && r.width < 640 ? (r.width - 56) / r.width : 1;
      const pts = current.units.flatMap((u) => u.anchors.map((a) => [X(a.e), Y(a.n)]));
      let x0 = Math.min(...pts.map((p) => p[0])), x1 = Math.max(...pts.map((p) => p[0]));
      let y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1]));
      const px = Math.max((x1 - x0) / free, (y1 - y0) * ar) * 1.15 / (r.width || 400);   // about how many metres a pixel shows
      const m = Math.max(250, 24 * px);                                                  // room for an anchor's ring at the edge,
      x0 -= m; x1 += m; y0 -= m; y1 += m + 24 * px;                                      // and for the scale bar at the foot
      const W = Math.max((x1 - x0) / free, (y1 - y0) * ar), H = W / ar;
      return { x: (x0 + x1) / 2 - W * free / 2, y: (y0 + y1) / 2 - H / 2, w: W, h: H };
    };
    let ui = null;
    const pz = panZoom(svg, fit, { minW: 600, maxW: 14000, onChange: (vb) => {
      upp = vb.w / Math.max(1, root.getBoundingClientRect().width); ui?.scale(upp); scaleHatch(svg, upp);
      draw();
    } });
    ui = chrome(root, { onZoom: (f) => pz.zoomBy(f), onReset: () => pz.fit() });
    ui.scale(pz.vb.w / Math.max(1, root.getBoundingClientRect().width));
    svg.classList.add('grab');
    new ResizeObserver(() => pz.resize()).observe(root);

    return {
      update(next) { current = next; draw(); return lines; },
      lines: () => lines,
      select,
      geo,
      fit: () => pz.fit(),
    };
  }

  window.SmartGeoRisk = { ...(window.SmartGeoRisk || {}), map: { study, planner, utm, assess, distToHazards } };
})();
