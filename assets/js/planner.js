/* ──────────────────────────────────────────────────────────────────────────
   Marine · Anchor planner (prototype)
   Angular: AnchorPlannerPage with a PlanStore (units, anchors, undo / redo, dirty), <app-plan-units>, <app-anchor-map>,
   <app-selection-detail>, <app-anchor-table> and <app-save-version-dialog>.
   Positions are on the study grid (EPSG:32631, metres) and shown in WGS 84 too; line status is worked out by map.assess().
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill } = SG;
  const { ready } = SG.initShell({ page: 'planner', context: 'marine', title: 'Anchor planner' });
  if (!ready) return;

  const canEdit = SG.can('edit-plan');
  const utm = SG.map.utm;
  const fleetUnit = (id) => D.fleet.find((f) => f.id === id);

  // Plan state: MP-01 at the rig position with the 8 anchors of SCN-OF-002, MP-02 1.3 km along the corridor
  const shift = (anchors, de, dn) => anchors.map((a) => ({ ...a, e: a.e + de, n: a.n + dn }));
  const C = D.rigCentre;
  const AX = { e: Math.sin(0.55), n: Math.cos(0.55) }; // roughly along the corridor (NNE)
  // Fairleads are fixed on the hull, so each line keeps its length from the plan (1050 or 1200 m)
  const withFairleads = (anchors, centre) => anchors.map((a) => {
    const de = a.e - centre.e, dn = a.n - centre.n, d = Math.hypot(de, dn), k = 1 - a.length / d;
    return { ...a, fx: Math.round(de * k * 10) / 10, fy: Math.round(dn * k * 10) / 10 };
  });
  const base = withFairleads(D.anchors, C);
  const initial = () => ({
    units: [
      { id: 'MP-01', unit: 'syn-alpha', centre: { ...C }, anchors: base.map((a) => ({ ...a })) },
      { id: 'MP-02', unit: 'syn-alpha', centre: { e: C.e + AX.e * 1500, n: C.n + AX.n * 1500 }, anchors: shift(base, AX.e * 1500, AX.n * 1500) },
    ],
  });
  let state = initial();
  let saved = JSON.stringify(state);
  let version = 1;
  const undo = [], redo = [];
  let sel = { ui: 0, ai: 2 };

  const snapshot = () => JSON.stringify(state);
  const dirty = () => snapshot() !== saved;
  const push = () => { undo.push(snapshot()); if (undo.length > 50) undo.shift(); redo.length = 0; };

  // Added from the fleet library (fleet.html → planner.html?unit=…)
  const wanted = new URLSearchParams(location.search).get('unit');
  if (wanted && fleetUnit(wanted)) {
    const f = fleetUnit(wanted);
    if (f.lines && canEdit) {
      const id = `MP-0${state.units.length + 1}`;
      const de = -AX.e * 1700, dn = -AX.n * 1700;
      const anchors = Array.from({ length: f.lines }, (_, i) => {
        const t = ((360 / f.lines) * i + 360 / f.lines / 2) * Math.PI / 180, r = i % 2 ? 1200 : 1050;
        return { id: `A${i + 1}`, fairlead: `F${i + 1}`, e: C.e + de + Math.sin(t) * (r + 57), n: C.n + dn + Math.cos(t) * (r + 57) };
      });
      push();
      state.units.push({ id, unit: f.id, centre: { e: C.e + de, n: C.n + dn }, anchors });
      sel = { ui: state.units.length - 1, ai: 0 };
      setTimeout(() => SG.toast(`${f.name} added as ${id}. Place its anchors, then save a new version.`, { tone: 'success' }), 400);
    } else if (!f.lines) {
      setTimeout(() => SG.toast(`${f.name} holds position without anchors, so there is nothing to plan here.`), 400);
    }
    history.replaceState(history.state, '', 'planner.html');
  }

  // Map
  const map = SG.map.planner(document.querySelector('[data-map]'), {
    state,
    readonly: !canEdit,
    onMove: (ui, ai, e, n, keyed) => {
      if (!moving && !keyed) { push(); moving = true; }
      if (keyed) push();
      const a = state.units[ui].anchors[ai];
      a.e = Math.round(e * 10) / 10; a.n = Math.round(n * 10) / 10;
      sel = { ui, ai };
      refresh();
    },
    onCommit: () => { moving = false; refresh(); },
    onSelect: (ui, ai) => { sel = { ui, ai }; renderDetail(); renderTable(); renderUnits(); },
  });
  let moving = false;
  let lines = map.update(state);

  // Plans and toolbar
  document.querySelector('[data-plan-pick]').innerHTML = D.plans.map((p) => `<option value="${p.id}">${p.id} · ${esc(p.name)}</option>`).join('');
  document.querySelector('[data-plan-pick]').addEventListener('change', (e) => {
    if (e.target.value !== 'SCN-OF-002') { SG.toast('In this prototype the planner opens SCN-OF-002. SCN-OF-001 is kept with its screening.'); e.target.value = 'SCN-OF-002'; }
  });
  const toolbar = document.querySelector('[data-toolbar]');
  toolbar.innerHTML = canEdit ? `
    <div class="flex items-center gap-0.5" role="group" aria-label="History">
      ${SG.iconButton('undo', 'Undo', { tip: 'Undo (Ctrl+Z)', kind: 'ghost', side: 'below', attrs: 'data-undo' })}
      ${SG.iconButton('redo', 'Redo', { tip: 'Redo (Ctrl+Shift+Z)', kind: 'ghost', side: 'below', attrs: 'data-redo' })}
      ${SG.iconButton('reset', 'Reset to the saved version', { tip: 'Reset to saved', kind: 'ghost', side: 'below', attrs: 'data-reset' })}
    </div>
    <span class="mx-1 h-6 w-px bg-ice/10"></span>
    <button type="button" class="btn btn-secondary btn-sm" data-open-assistant data-ask="Which anchors are close to mapped hazards?">${icon('sparkles', 'size-3.5 text-electric light:text-sea')}Check with the assistant</button>
    <button type="button" class="btn btn-secondary btn-sm" data-save>${icon('check', 'size-3.5')}Save version</button>
    <a href="screening.html" class="btn btn-primary btn-sm" data-run>${icon('play', 'size-3.5')}Run screening</a>`
    : `<button type="button" class="btn btn-secondary btn-sm" data-open-assistant data-ask="Assess my current anchor pattern">${icon('sparkles', 'size-3.5 text-electric light:text-sea')}Assess with the assistant</button>
       ${SG.can('request-alternative') ? `<a href="handover.html#alternatives" class="btn btn-primary btn-sm">Request an alternative position</a>` : ''}`;

  function refresh() {
    lines = map.update(state);
    renderUnits(); renderDetail(); renderTable(); renderNotice();
  }

  function renderNotice() {
    const n = document.querySelector('[data-notice]');
    const d = dirty();
    document.querySelector('[data-dirty]').innerHTML = d ? '<span class="pill pill-sm pill-warn">Unsaved changes</span>' : `<span class="text-sm text-ice/55">Version ${version} · saved</span>`;
    toolbar.querySelector('[data-undo]')?.toggleAttribute('disabled', !undo.length);
    toolbar.querySelector('[data-redo]')?.toggleAttribute('disabled', !redo.length);
    toolbar.querySelector('[data-reset]')?.toggleAttribute('disabled', !d);
    toolbar.querySelector('[data-save]')?.toggleAttribute('disabled', !d);
    const conflicts = lines.filter((l) => l.status === 'conflict');
    n.innerHTML = !canEdit
      ? `<div class="callout callout-info">${icon('eye', 'mt-0.5 size-5 text-info')}<p class="text-ice/80">You're viewing this plan. It's edited by ${SG.whoCan('edit-plan')}. To ask for other positions, request an alternative.</p></div>`
      : d
        ? `<div class="callout callout-warn">${icon('warn', 'mt-0.5 size-5 text-warn')}<p class="text-ice/80">The latest screening, <span class="font-mono text-[13px]">RUN-OF-69E43A326B</span>, is now out of date: this plan has unsaved changes. Save a new version, then run the screening.</p></div>`
        : conflicts.length
          ? `<div class="callout callout-alert">${icon('x', 'mt-0.5 size-5 text-alert')}<p class="text-ice/80"><strong class="font-semibold text-ice">${conflicts.length} lines cross another unit's lines.</strong> Drag the anchors apart, or select one and use the arrow keys to move it 10 m at a time.</p></div>`
          : '';
  }

  function unitStatus(ui) {
    const ls = lines.filter((l) => l.ui === ui);
    if (ls.some((l) => l.status === 'conflict')) return 'conflict';
    return 'nodata';
  }
  function renderUnits() {
    document.querySelector('[data-units]').innerHTML = state.units.map((u, ui) => {
      const f = fleetUnit(u.unit);
      return `<li><button type="button" class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors outline-offset-[-2px] hover:bg-ice/[0.03] focus-visible:outline-2 focus-visible:outline-electric ${ui === sel.ui ? 'bg-sea/10 light:bg-sea/[0.06]' : ''}" aria-pressed="${ui === sel.ui}" data-unit="${ui}">
        <span class="mt-0.5 font-mono text-sm font-semibold">${u.id}</span>
        <span class="min-w-0 flex-1"><span class="block truncate text-sm">${esc(f.name)}</span><span class="block text-xs text-ice/55">${u.anchors.length} lines</span></span>
        ${statusPill(unitStatus(ui))}
      </button></li>`;
    }).join('');
  }
  document.querySelector('[data-units]').addEventListener('click', (e) => { const b = e.target.closest('[data-unit]'); if (b) { sel = { ui: +b.dataset.unit, ai: 0 }; map.select(sel.ui, sel.ai); } });

  document.querySelector('[data-add-unit]').innerHTML = canEdit
    ? `<label for="add-unit" class="field-label">Add a vessel, rig or barge</label>
       <div class="mt-1.5 flex gap-2"><select id="add-unit" class="field h-9 min-w-0 flex-1">${D.fleet.filter((f) => f.lines).map((f) => `<option value="${f.id}">${esc(f.name)}</option>`).join('')}</select>
       <button type="button" class="btn btn-secondary btn-sm h-9" data-add>${icon('plus', 'size-3.5')}Add</button></div>
       <a href="fleet.html" class="link mt-2 inline-block text-xs">Browse the fleet library</a>`
    : `<a href="fleet.html" class="link text-sm">Browse the fleet library</a>`;
  document.querySelector('[data-add]')?.addEventListener('click', () => {
    location.href = SG.colorMode.carry(`planner.html?unit=${document.querySelector('#add-unit').value}`);
  });

  const fmt = (v, d) => v.toFixed(d);
  function renderDetail() {
    const L = lines.find((l) => l.ui === sel.ui && l.ai === sel.ai) || lines[0];
    const u = state.units[L.ui];
    const [lat, lon] = utm.toLatLon(L.anchor.e, L.anchor.n);
    const near = L.near;
    const missing = ['EX-OF-1', 'EX-OF-2', ...(lines.some((l) => l.ui === L.ui && l.status === 'no-survey') ? ['EX-OF-6'] : [])];
    document.querySelector('[data-detail]').innerHTML = `
      <div class="panel-head py-3"><h2 class="panel-title"><span class="font-mono">${u.id} · ${L.anchor.id}</span></h2>${statusPill(L.status)}</div>
      <div class="p-4">
        <p class="text-sm text-ice/70">${esc(L.reason)}.</p>
        <dl class="kv mt-4 text-[13px]">
          <dt>Latitude</dt><dd class="font-mono">${fmt(lat, 5)}° N</dd>
          <dt>Longitude</dt><dd class="font-mono">${fmt(lon, 5)}° E</dd>
          <dt>Easting</dt><dd class="font-mono">${fmt(L.anchor.e, 1)} m</dd>
          <dt>Northing</dt><dd class="font-mono">${fmt(L.anchor.n, 1)} m</dd>
          <dt>Bearing</dt><dd class="font-mono">${fmt(L.bearing, 1)}° from ${L.anchor.fairlead}</dd>
          <dt>Line length</dt><dd class="font-mono">${Math.round(L.length)} m</dd>
          <dt>Nearest hazard</dt><dd>${Math.round(near.d)} m · ${esc(near.h.label.toLowerCase())}${near.d < 320 ? '<span class="block text-xs text-warn">Within the 320 m caution distance (C-OF-4)</span>' : ''}</dd>
        </dl>
        ${canEdit ? '<p class="mt-4 text-xs text-ice/50">Drag the anchor on the map, or select it and use the arrow keys to move it 10 m.</p>' : ''}
      </div>
      <div class="border-t border-ice/[0.07] p-4 light:border-ice/10">
        <p class="text-sm font-medium">${u.id} · ${esc(fleetUnit(u.unit).name)}</p>
        <dl class="kv mt-3 text-[13px]">
          <dt>Suitability</dt><dd>Not ranked</dd>
          <dt>Confidence</dt><dd>Low</dd>
          <dt>Risk</dt><dd>Not classified</dd>
          <dt>Can't check</dt><dd class="font-mono text-xs">${missing.join(', ')}</dd>
        </dl>
      </div>`;
  }

  function renderTable() {
    const u = state.units[sel.ui];
    document.querySelector('[data-table-unit]').innerHTML = `<span class="font-mono">${u.id}</span>`;
    document.querySelector('[data-anchors]').innerHTML = lines.filter((l) => l.ui === sel.ui).map((L) => {
      const [lat, lon] = utm.toLatLon(L.anchor.e, L.anchor.n);
      return `<tr data-row data-ai="${L.ai}" tabindex="0" aria-selected="${L.ai === sel.ai}">
        <td class="font-mono font-semibold">${L.anchor.id}</td><td class="font-mono text-ice/70">${L.anchor.fairlead}</td>
        <td class="num">${fmt(lat, 5)}</td><td class="num">${fmt(lon, 5)}</td>
        <td class="num">${fmt(L.anchor.e, 1)}</td><td class="num">${fmt(L.anchor.n, 1)}</td>
        <td class="num">${fmt(L.bearing, 1)}°</td><td class="num">${Math.round(L.length)} m</td>
        <td class="whitespace-nowrap">${statusPill(L.status)}</td>
      </tr>`;
    }).join('');
  }
  document.querySelector('[data-anchors]').addEventListener('click', (e) => { const r = e.target.closest('[data-ai]'); if (r) { sel = { ui: sel.ui, ai: +r.dataset.ai }; map.select(sel.ui, sel.ai); } });

  // Undo, redo, reset, save
  toolbar.addEventListener('click', (e) => {
    if (e.target.closest('[data-undo]') && undo.length) { redo.push(snapshot()); state = JSON.parse(undo.pop()); refresh(); }
    if (e.target.closest('[data-redo]') && redo.length) { undo.push(snapshot()); state = JSON.parse(redo.pop()); refresh(); }
    if (e.target.closest('[data-reset]')) { push(); state = JSON.parse(saved); refresh(); SG.toast('Back to the saved version'); }
    if (e.target.closest('[data-save]')) { document.querySelector('[data-save-plan]').textContent = 'SCN-OF-002'; document.querySelector('[data-save-form]').reset(); document.querySelector('[data-save-dialog]').showModal(); }
  });
  document.querySelector('[data-save-form]').addEventListener('submit', () => {
    version += 1; saved = snapshot(); refresh();
    SG.toast(`Saved as SCN-OF-002 version ${version}. Run the screening to update the results.`, { tone: 'success' });
  });
  document.addEventListener('keydown', (e) => {
    if (!canEdit || e.target.matches('input, textarea, select')) return;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); toolbar.querySelector(e.shiftKey ? '[data-redo]' : '[data-undo]')?.click(); }
  });
  window.addEventListener('beforeunload', (e) => { if (dirty()) { e.preventDefault(); e.returnValue = ''; } });

  // For the assistant: anchors within the 320 m caution distance of a mapped hazard
  SG.planner = {
    nearHazards: () => lines.filter((l) => l.near.d < 320).map((l) => ({ id: `${l.unit.id} ${l.anchor.id}`, dist: Math.round(l.near.d), label: l.near.h.label })),
  };

  map.select(sel.ui, sel.ai);
  refresh();
})();
