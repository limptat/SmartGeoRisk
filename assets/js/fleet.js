/* ──────────────────────────────────────────────────────────────────────────
   Marine · Fleet library (prototype)
   Angular: FleetLibraryPage with <app-fleet-cards> (filters + search) and <app-add-unit-dialog>.
   "Plan with this unit" opens the planner with the unit added (planner.html?unit=…).
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, redraw } = SG;
  const { ready } = SG.initShell({ page: 'fleet', context: 'marine', title: 'Fleet library' });
  if (!ready) return;

  const canEdit = SG.can('edit-plan');
  const fleet = D.fleet.map((f) => ({ ...f, state: 'demo' }));
  let kind = 'all', q = '';
  document.querySelector('[data-actions]').innerHTML = canEdit ? `<button type="button" class="btn btn-primary" data-add>${icon('plus')}Add a unit</button>` : '';

  const KINDS = [['all', 'All'], ['vessel', 'Vessels'], ['rig', 'Rigs'], ['barge', 'Barges']];
  const renderFilter = () => {
    redraw(document.querySelector('[data-kind-filter]'), KINDS.map(([k, l]) => `<button type="button" class="chip" aria-pressed="${k === kind}" data-kind="${k}">${l} <span class="chip-count">${fleet.filter((f) => k === 'all' || f.kind === k).length}</span></button>`).join(''));
  };
  const ICON = { rig: 'drill', vessel: 'ship', barge: 'ship' };

  function render() {
    const list = fleet.filter((f) => (kind === 'all' || f.kind === kind) && (!q || `${f.name} ${f.cls}`.toLowerCase().includes(q)));
    document.querySelector('[data-cards]').innerHTML = list.map((f) => `
      <article class="panel flex flex-col">
        <div class="flex items-start gap-3 p-5 pb-0">
          <span class="grid size-10 shrink-0 place-items-center rounded-xl bg-ice/[0.06] text-ice/75">${icon(ICON[f.kind], 'size-5')}</span>
          <div class="min-w-0"><h2 class="font-semibold">${esc(f.name)}</h2><p class="text-sm text-ice/60">${esc(f.cls)}</p></div>
        </div>
        <dl class="kv flex-1 p-5">
          <dt>Size</dt><dd>${esc(f.size)} · draft ${esc(f.draft)}</dd>
          <dt>Mooring</dt><dd>${esc(f.mooring)}</dd>
          <dt>Lines</dt><dd>${f.lines ? `${f.lines} · fairleads F1–F${f.lines}` : 'None'}</dd>
          <dt>Anchor</dt><dd>${esc(f.anchor)}${f.lines ? ' (illustrative)' : ''}</dd>
        </dl>
        <div class="flex items-center justify-between gap-3 border-t border-ice/[0.07] px-5 py-3.5 light:border-ice/10">
          <span class="pill pill-sm ${f.state === 'checking' ? 'pill-warn' : 'pill-idle'}">${f.state === 'checking' ? 'Waiting for a check' : 'Synthetic demo'}</span>
          ${f.lines && canEdit && f.state !== 'checking' ? `<a href="planner.html?unit=${f.id}" class="btn btn-secondary btn-sm">${icon('anchor', 'size-3.5')}Plan with this unit</a>`
            : !f.lines ? '<span class="text-xs text-ice/50">Not screened: no anchors</span>' : ''}
        </div>
      </article>`).join('');
    const empty = document.querySelector('[data-empty]');
    empty.hidden = list.length > 0;
    empty.innerHTML = `<div class="panel"><div class="empty py-14"><span class="empty-icon">${icon('ship', 'size-6')}</span>
      <p class="mt-4 font-semibold">${kind === 'barge' && !q ? 'No barges in the library yet' : 'Nothing matches'}</p>
      <p class="mt-1 max-w-sm text-sm text-ice/60">${kind === 'barge' && !q ? 'Add a barge with its mooring specification to plan with it.' : 'Try another word, or clear the search.'}</p>
      ${kind === 'barge' && canEdit ? `<button type="button" class="btn btn-primary mt-5" data-add>${icon('plus')}Add a unit</button>` : ''}</div></div>`;
  }

  document.querySelector('[data-kind-filter]').addEventListener('click', (e) => { const b = e.target.closest('[data-kind]'); if (b) { kind = b.dataset.kind; renderFilter(); render(); } });
  document.querySelector('[data-search]').addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); render(); });
  const dlg = document.querySelector('[data-spec-dialog]'), form = document.querySelector('[data-spec-form]');
  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-add]')) return;
    form.reset();
    if (kind !== 'all') form.elements.kind.value = kind;   // from the Barges list, add a barge
    dlg.showModal();
  });
  form.addEventListener('submit', (e) => {
    if (!form.elements.name.value.trim()) { e.preventDefault(); form.elements.name.focus(); return; }
    const k = form.elements.kind.value;
    fleet.push({ id: `new-${fleet.length}`, name: form.elements.name.value.trim(), kind: k, cls: k === 'rig' ? 'Rig' : k === 'barge' ? 'Barge' : 'Vessel', size: 'From the specification', draft: '–', mooring: +form.elements.lines.value ? 'Spread mooring (seabed anchors)' : 'Dynamic positioning (no anchors)', lines: +form.elements.lines.value, anchor: 'From the specification', state: 'checking' });
    if (kind !== 'all') kind = k;                          // the new unit is always in the list you see
    q = ''; document.querySelector('[data-search]').value = '';
    renderFilter(); render();
    SG.toast('Unit added. It can be planned with once a mooring engineer has checked it.', { tone: 'success' });
  });

  renderFilter(); render();
})();
