/* ──────────────────────────────────────────────────────────────────────────
   Studies (prototype)
   Angular: StudiesPage with <app-study-table> (filters + search), <app-study-detail> and <app-new-study-dialog>.
   New studies are kept on this device (localStorage, sgr.newStudies) in the prototype.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, fmtDate, stateMark } = SG;
  const { user, study: active, ready } = SG.initShell({ page: 'studies', title: 'Studies' });
  if (!ready) return;

  const canCreate = SG.can('upload-data') && user.role === 'gis-analyst';
  document.querySelector('[data-new-wrap]').innerHTML = canCreate
    ? `<button type="button" class="btn btn-primary" data-open-new>${icon('plus')}New study</button>`
    : SG.note(`New studies are set up by ${SG.whoCan('release-data')}.`, { cls: 'max-w-xs' });

  let env = 'all', query = '', selected = active.id, shown = [];
  const rows = document.querySelector('[data-rows]');
  const empty = document.querySelector('[data-empty]');
  const detail = document.querySelector('[data-detail]');
  const project = (id) => D.projects.find((p) => p.id === id);
  const all = () => SG.study.all();

  function counts() {
    ['all', 'offshore', 'onshore'].forEach((k) => {
      document.querySelector(`[data-count="${k}"]`).textContent = all().filter((s) => k === 'all' || s.env === k).length;
    });
  }

  function render() {
    const list = all().filter((s) => (env === 'all' || s.env === env) && (!query || `${s.id} ${s.name} ${s.owner}`.toLowerCase().includes(query)));
    rows.innerHTML = list.map((s) => `
      <tr data-row="${esc(s.id)}" aria-selected="${s.id === selected}" tabindex="0">
        <td class="min-w-[15rem]">
          <span class="block font-mono text-xs whitespace-nowrap text-ice/55">${esc(s.id)}${s.id === active.id ? '<span class="pill pill-sm pill-info ml-2 h-5 px-2 font-sans">Active</span>' : ''}</span>
          <span class="mt-0.5 block font-medium">${esc(s.name)}</span>${s.parent ? `<span class="mt-0.5 block text-xs text-ice/50">Working copy of ${esc(s.parent)} for released uploads</span>` : ''}
        </td>
        <td>${SG.envPill(s)}</td>
        <td class="whitespace-nowrap">${SG.stagePill(s)}</td>
        <td class="whitespace-nowrap">${s.content ? `<span class="inline-flex items-center gap-1.5 text-sm">${stateMark('blocked')}3 gaps</span>` : '<span class="text-sm text-ice/50">No data yet</span>'}</td>
        <td class="text-sm whitespace-nowrap text-ice/70">${s.project ? `${esc(project(s.project)?.name || s.project)}` : '<span class="text-ice/45">None</span>'}</td>
        <td class="text-sm whitespace-nowrap text-ice/70">${fmtDate(s.updated)}</td>
      </tr>`).join('');
    empty.hidden = list.length > 0;
    rows.closest('table').hidden = !list.length;
    if (!list.length) {
      empty.innerHTML = env === 'onshore' && !query ? `
        <div class="empty py-14"><span class="empty-icon">${icon('mountain', 'size-6')}</span>
          <p class="mt-4 font-semibold">No onshore studies yet</p>
          <p class="mt-1 max-w-md text-sm text-ice/60">Onshore studies screen well-pad locations: terrain, landslide, flood and erosion, ground stability, land use and access.</p>
          ${canCreate ? `<button type="button" class="btn btn-primary mt-5" data-open-new data-env-preset="onshore">${icon('plus')}New onshore study</button>` : ''}</div>`
        : `<div class="empty py-14"><span class="empty-icon">${icon('search', 'size-6')}</span><p class="mt-4 font-semibold">No studies match</p><p class="mt-1 text-sm text-ice/60">Try another word, or clear the search.</p></div>`;
    }
    shown = list;
    renderDetail();
  }

  /* The detail panel follows the table: it shows the selected study only while that study is listed.
     Nothing listed: no panel, and the table's empty state takes the full width. Listed, but the selection is
     filtered out: a quiet "Select a study" note. The selection is kept, so clearing the filter brings it back. */
  function renderDetail() {
    const s = shown.some((x) => x.id === selected) ? SG.study.get(selected) : null;
    detail.hidden = !shown.length;
    rows.closest('section').classList.toggle('xl:col-span-2', !shown.length);
    if (!s) {
      detail.innerHTML = shown.length ? `
        <div class="empty py-12"><span class="empty-icon">${icon('folder', 'size-6')}</span>
          <p class="mt-4 font-semibold">No study selected</p>
          <p class="mt-1 max-w-xs text-sm text-ice/60">Select a study in the list to see its details and steps.</p></div>` : '';
      return;
    }
    const progress = s.content ? D.progress : null;
    detail.innerHTML = `
      ${s.content ? '<div class="relative h-56 border-b border-ice/[0.07] light:border-ice/10" data-detail-map></div>' : ''}
      <div class="p-5">
        <p class="font-mono text-xs text-ice/55">${esc(s.id)}</p>
        <h2 class="mt-1 text-lg leading-snug font-semibold">${esc(s.name)}</h2>
        <div class="mt-3 flex flex-wrap gap-2">${SG.envPill(s)}${SG.stagePill(s)}</div>
        <dl class="kv mt-5">
          <dt>Owner</dt><dd>${SG.person(s.owner)}</dd>
          <dt>Project</dt><dd>${s.project ? esc(project(s.project)?.name || s.project) : 'None'}</dd>
          <dt>Study grid</dt><dd><span class="font-mono text-[13px]">${esc(s.crs)}</span>${s.crsName ? `<span class="block text-xs text-ice/55">${esc(s.crsName)}</span>` : ''}</dd>
          ${s.vertical ? `<dt>Vertical datum</dt><dd>${esc(s.vertical)}</dd>` : ''}
          ${s.source ? `<dt>Source data</dt><dd>${esc(s.source)}</dd>` : ''}
          ${s.area ? `<dt>Area</dt><dd>${esc(s.area)}</dd>` : ''}
          <dt>Created</dt><dd>${fmtDate(s.created)}</dd>
        </dl>
        ${progress ? `
          <p class="mt-5 text-sm font-medium text-ice/70">Steps</p>
          <ul class="mt-2 grid grid-cols-1 gap-1.5 text-sm">${SG.STEPS.map((st, i) => `<li class="flex items-center gap-2">${stateMark(progress[st.id].state)}<span class="w-24 shrink-0">${i + 1}. ${st.title}</span><span class="truncate text-ice/55">${esc(progress[st.id].note)}</span></li>`).join('')}</ul>` : ''}
        <div class="mt-6 flex flex-wrap gap-2">
          ${s.parent ? `<button type="button" class="btn btn-primary" data-open-study="${esc(s.parent)}">Open ${esc(s.parent)}</button>`
            : `<button type="button" class="btn btn-primary" data-open-study="${esc(s.id)}">${s.id === active.id ? 'Continue' : 'Open study'}${icon('arrowRight')}</button>`}
        </div>
      </div>`;
    const m = detail.querySelector('[data-detail-map]');
    if (m) SG.map.study(m, { interactive: false, watermark: false, layers: { contacts: false } });
  }

  document.querySelector('[data-env-filter]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-env]'); if (!b) return;
    env = b.dataset.env;
    document.querySelectorAll('[data-env]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    render();
  });
  document.querySelector('[data-search]').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
  rows.addEventListener('click', (e) => { const r = e.target.closest('[data-row]'); if (r) { selected = r.dataset.row; rows.querySelectorAll('[data-row]').forEach((x) => x.setAttribute('aria-selected', String(x === r))); renderDetail(); } });
  rows.addEventListener('keydown', (e) => { if (e.key === 'Enter') e.target.closest('[data-row]')?.click(); });
  detail.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-study]'); if (!b) return;
    SG.study.set(b.dataset.openStudy);
    location.href = SmartGeoRisk.colorMode.carry('readiness.html');
  });

  // New study
  const dialog = document.querySelector('[data-new-dialog]');
  const form = document.querySelector('[data-new-form]');
  form.querySelector('[data-projects]').innerHTML = `<option value="">No project yet</option>${D.projects.map((p) => `<option value="${p.id}">${esc(p.name)} (${p.id})</option>`).join('')}`;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-new]'); if (!b) return;
    form.reset();
    if (b.dataset.envPreset) form.elements.env.value = b.dataset.envPreset;
    form.querySelector('[data-name-error]').classList.add('hidden');
    dialog.showModal();
  });
  form.querySelector('[data-fake-browse]').addEventListener('click', () => SG.toast('In the prototype, draw the area after the study is created.'));
  form.addEventListener('submit', (e) => {
    const name = form.elements.name.value.trim();
    if (!name) { e.preventDefault(); form.querySelector('[data-name-error]').classList.remove('hidden'); form.elements.name.setAttribute('aria-invalid', 'true'); form.elements.name.focus(); return; }
    const envValue = form.elements.env.value;
    const n = all().filter((s) => s.id.startsWith('NS-')).length + 1;
    const id = `NS-${String(n).padStart(4, '0')}`;
    const now = new Date().toISOString().slice(0, 19);
    SG.study.add({ id, name, env: envValue, stage: 0, project: form.elements.project.value || null, owner: user.name, created: now, updated: now, crs: 'Set from the area', content: false });
    SG.study.set(id);
    SG.toast(`${id} created. Next, add its data.`, { tone: 'success' });
    setTimeout(() => { location.href = SmartGeoRisk.colorMode.carry('readiness.html'); }, 900);
  });
  if (location.hash === '#new' && canCreate) dialog.showModal();

  counts();
  render();
})();
