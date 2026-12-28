/* ──────────────────────────────────────────────────────────────────────────
   Step 3 · Hazards (prototype)
   Angular: HazardsPage with <app-map-layers>, <app-study-map>, <app-hazard-checklist> (accept, amend, reject)
   and <app-hazard-catalogue>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, redraw } = SG;
  const { ready } = SG.initShell({ page: 'hazards', context: 'study', step: 'hazards' });
  if (!ready) return;

  const canCheck = SG.can('verify-hazards');
  const types = D.hazardTypes.map((t) => ({ ...t, state: 'unknown' }));
  let selected = null;

  function summary() {
    const checked = types.filter((t) => t.state !== 'unknown').reduce((s, t) => s + t.count, 0);
    const typesDone = types.filter((t) => t.state !== 'unknown').length;
    const allLayers = D.layers.flatMap((g) => g.layers || g.items || []);
    const withData = allLayers.filter((l) => l.available !== false).length;
    document.querySelector('[data-summary]').innerHTML = SG.statStrip([
      { label: 'Features checked', icon: 'clipboard', value: checked, of: 255, note: `${255 - checked} still to check`, tone: checked < 255 ? 'warn' : '' },
      { label: 'Hazard types checked', icon: 'warn', value: typesDone, of: types.length, note: typesDone < types.length ? 'accept, amend or reject each' : 'all checked', tone: typesDone < types.length ? 'warn' : '' },
      { label: 'Map layers with data', icon: 'layers', value: withData, of: allLayers.length, note: 'no data: pipelines and cables, geotechnical points' },
      { label: 'Features mapped', icon: 'map', value: 255, note: 'from 15 released datasets' },
    ]);
  }

  // Map
  const map = SG.map.study(document.querySelector('[data-map]'), { onPick: (type) => select(type) });

  // Layers
  document.querySelector('[data-layers]').innerHTML = D.layers.map((g) => `
    <div><p class="group-label">${g.group}</p>
      <ul class="mt-2 space-y-2.5">${g.items.map((l) => `
        <li class="flex items-start justify-between gap-3">
          <span id="lyr-${l.id}" class="min-w-0 text-sm ${l.available === false ? 'text-ice/45' : ''}">${esc(l.name)}${l.note ? `<span class="block text-xs text-ice/50">${esc(l.note)}</span>` : ''}${l.available === false ? '<span class="block text-xs text-alert">No data in this study</span>' : ''}</span>
          <button type="button" role="switch" class="switch mt-0.5" aria-checked="${!!l.on}" aria-labelledby="lyr-${l.id}" data-layer-toggle="${l.id}" ${l.available === false ? 'disabled' : ''}></button>
        </li>`).join('')}</ul></div>`).join('');
  document.querySelector('[data-layers]').addEventListener('click', (e) => {
    const s = e.target.closest('[data-layer-toggle]'); if (!s || s.disabled) return;
    const on = s.getAttribute('aria-checked') !== 'true';
    s.setAttribute('aria-checked', String(on));
    map.setLayer(s.dataset.layerToggle, on);
  });

  // Hazard types
  const SW = ['', 'haz-1', 'haz-2', 'haz-3'];
  function renderTypes() {
    redraw(document.querySelector('[data-types]'), types.map((t) => `
      <li><button type="button" class="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors outline-offset-[-2px] hover:bg-ice/[0.03] focus-visible:outline-2 focus-visible:outline-electric ${t.id === selected ? 'bg-sea/10 light:bg-sea/[0.06]' : ''}" aria-pressed="${t.id === selected}" data-type="${t.id}">
        <span class="swatch ${SW[t.level]} mt-1"></span>
        <span class="min-w-0 flex-1"><span class="block text-sm font-medium">${esc(t.name)}</span><span class="block text-xs text-ice/55">${esc(t.group)} · ${t.count} features</span></span>
        ${statusPill(t.state)}
      </button></li>`).join(''));
  }
  function renderDetail() {
    const box = document.querySelector('[data-type-detail]');
    const t = types.find((x) => x.id === selected);
    box.hidden = !t;
    if (!t) return;
    const off = (state) => (canCheck && t.state !== state ? '' : 'disabled');   // the state it is already in is not on offer
    redraw(box, `
      <p class="font-semibold">${esc(t.name)}</p>
      <p class="mt-0.5 text-sm text-ice/60">${esc(t.detail || t.group)}. ${t.count} features, for example <span class="font-mono text-xs">${esc(t.ids)}</span></p>
      <div class="mt-4 flex flex-wrap gap-2">
        <button type="button" class="btn btn-primary btn-sm" data-check="accepted" ${off('accepted')}>${icon('check', 'size-3.5')}Accept</button>
        <button type="button" class="btn btn-secondary btn-sm" data-check="conditions" ${off('conditions')}>Amend</button>
        <button type="button" class="btn btn-danger btn-sm" data-check="rejected" ${off('rejected')}>Reject</button>
      </div>
      ${SG.note(canCheck ? 'Accepting checks every feature of this type at once. You can amend single features on the map later.' : `Checked by ${SG.whoCan('verify-hazards')}.`, { cls: 'mt-2.5' })}`);
  }
  function select(type) {
    selected = type && selected !== type ? type : null;
    map.highlight(selected);
    renderTypes(); renderDetail();
  }
  document.querySelector('[data-types]').addEventListener('click', (e) => { const b = e.target.closest('[data-type]'); if (b) select(b.dataset.type); });
  document.querySelector('[data-type-detail]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-check]'); if (!b || b.disabled) return;
    const t = types.find((x) => x.id === selected);
    t.state = b.dataset.check;
    renderTypes(); renderDetail(); summary();
    SG.toast(`${t.name}: ${SG.STATUS[t.state][0].toLowerCase()} (${t.count} features)`, { tone: t.state === 'rejected' ? 'info' : 'success' });
  });

  document.querySelector('[data-catalogue]').innerHTML = D.hazardCatalogue.map((h) => `
    <li class="text-sm"><span class="font-medium">${esc(h.name)}</span><span class="block font-mono text-xs text-ice/50">${esc(h.refs)}</span></li>`).join('');

  summary(); renderTypes();
})();
