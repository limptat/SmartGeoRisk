/* ──────────────────────────────────────────────────────────────────────────
   Step 5 · Screening (prototype)
   Angular: ScreeningPage with <app-run-setup> (confirm before run), <app-study-map>, <app-run-results>
   (locations + why, sensitivity, compare runs). Runs go through ScreeningService; the progress follows the method.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, fmtDateTime, stateMark, redraw } = SG;
  const { ready } = SG.initShell({ page: 'screening', context: 'study', step: 'screening' });
  if (!ready) return;

  const runs = D.runs.map((r) => ({ ...r }));
  let current = runs[0].id;
  let selectedPattern = 'MP-01';

  const planSel = document.querySelector('[data-plan]');
  planSel.innerHTML = D.plans.map((p) => `<option value="${p.id}">${p.id} v${p.version} · ${esc(p.name)}</option>`).join('');
  const units = () => (planSel.value === 'SCN-OF-002' ? 'MP-01, MP-02 · SYN Semi-sub Alpha' : 'MP-01 · SYN Semi-sub Alpha');
  const showUnits = () => { document.querySelector('[data-units]').textContent = units(); };
  planSel.addEventListener('change', showUnits); showUnits();

  if (!SG.canOpen('planner.html')) document.querySelector('[data-open-planner]').remove();

  const canRun = SG.can('run-screening');
  document.querySelector('[data-run-btn]').innerHTML = canRun
    ? `<button type="submit" class="btn btn-primary w-full">${icon('play', 'size-4')}Run screening</button>`
    : `<button type="button" class="btn btn-primary w-full" disabled>${icon('play', 'size-4')}Run screening</button>${SG.note(`Runs are started by ${SG.whoCan('run-screening')}.`, { cls: 'mt-2' })}`;

  SG.map.study(document.querySelector('[data-map]'), { fitTo: 'rig', layers: { contacts: false } });

  // Results
  const run = () => runs.find((r) => r.id === current);
  function renderRunPick() {
    document.querySelector('[data-run-pick]').innerHTML = runs.map((r) => `<option value="${r.id}" ${r.id === current ? 'selected' : ''}>${r.id}</option>`).join('');
  }
  function renderResults() {
    const r = run();
    document.querySelector('[data-run-meta]').innerHTML = `${esc(r.summary)} · plan ${r.plan} v${r.planVersion} · ${fmtDateTime(r.when)} by ${SG.person(r.by)} · <span class="text-warn">${r.mode}</span>`;
    redraw(document.querySelector('[data-rows]'), r.patterns.map((p) => `
      <tr data-row="${p.id}" tabindex="0" aria-selected="${p.id === selectedPattern}">
        <td class="whitespace-nowrap"><span class="font-mono font-medium">${p.id}</span><span class="block text-xs text-ice/55">${esc(p.unit)}</span></td>
        <td>${statusPill(p.exclusion === 'unknown' ? 'exclusion-unknown' : p.exclusion)}<span class="mt-1 block text-xs text-ice/55">${p.missing.length} can't be checked</span></td>
        <td class="text-sm">${p.suitability || '<span class="text-ice/60">Not ranked</span>'}</td>
        <td>${statusPill(p.confidence === 'Low' ? 'missing' : 'valid', { label: p.confidence, tip: 'Set by the weakest evidence it depends on' })}</td>
        <td class="text-sm text-ice/60">${p.risk || 'Not classified'}</td>
        <td class="font-mono text-sm text-ice/60">${p.rank || '–'}</td>
      </tr>`).join(''));
    renderWhy();
    renderCompare();
  }
  function renderWhy() {
    const p = run().patterns.find((x) => x.id === selectedPattern);
    const ex = (id) => D.exclusions.find((x) => x.id === id);
    document.querySelector('[data-why]').innerHTML = !p ? '' : `
      <p class="text-xs font-medium text-ice/55">Why this result</p>
      <h3 class="mt-1 font-semibold"><span class="font-mono">${p.id}</span> can't be ranked yet</h3>
      <p class="mt-2 text-sm leading-relaxed text-ice/70">${p.missing.length} exclusions can't be checked, so the result is Unknown. Unknown is never treated as a pass.</p>
      <ul class="mt-4 space-y-3 text-sm">${p.missing.map((id) => `
        <li class="flex gap-2.5">${stateMark('blocked', 'mt-0.5')}<span><span class="font-mono text-xs text-ice/55">${id}</span><span class="block">${esc(ex(id).name)}</span><span class="block text-xs text-ice/55">${id === 'EX-OF-6' ? 'Some anchors are outside survey coverage.' : 'Pipeline, cable and structure data is missing.'}</span></span></li>`).join('')}</ul>
      <div class="mt-5 flex flex-wrap gap-2">
        <a href="readiness.html#gate" class="btn btn-secondary btn-sm">Fix the data</a>
        <button type="button" class="btn btn-ghost btn-sm" data-open-assistant data-ask="Why is MP-01 not ranked?">${icon('sparkles', 'size-3.5')}Explain</button>
      </div>`;
  }
  function renderCompare() {
    const cols = runs.slice(0, 3);
    const rows = [
      ['Plan', (r) => `${r.plan} v${r.planVersion}`],
      ['Run on', (r) => fmtDateTime(r.when)],
      ['By', (r) => SG.person(r.by)],
      ['Mode', (r) => `<span class="text-warn">${r.mode}</span>`],
      ['Criteria set', (r) => `<span class="font-mono text-xs">${esc(r.criteria)}</span>`],
      ['Evidence revision', (r) => `<span class="font-mono text-xs">${r.evidence}</span>`],
      ['Patterns', (r) => r.patterns.length],
      ['Eligible', (r) => r.patterns.filter((p) => p.exclusion === 'eligible').length],
      ['Unknown', (r) => r.patterns.filter((p) => p.exclusion === 'unknown').length],
    ];
    document.querySelector('[data-compare]').innerHTML = `<thead><tr><th scope="col"><span class="sr-only">Detail</span></th>${cols.map((r) => `<th scope="col" class="font-mono">${r.id}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(([label, f]) => `<tr><th scope="row">${label}</th>${cols.map((r) => `<td class="text-sm">${f(r)}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }

  document.querySelector('[data-run-pick]').addEventListener('change', (e) => { current = e.target.value; renderResults(); });
  document.querySelector('[data-rows]').addEventListener('click', (e) => { const r = e.target.closest('[data-row]'); if (r) { selectedPattern = r.dataset.row; renderResults(); } });

  // Run: confirm, then step through the method
  let tidy = 0;
  document.querySelector('[data-run-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!canRun) return;
    clearTimeout(tidy);
    const plan = D.plans.find((p) => p.id === planSel.value);   // the plan as it was when the run started
    const prog = document.querySelector('[data-progress]');
    const btn = e.target.querySelector('button[type="submit"]');
    const focused = document.activeElement === btn;   // a disabled button drops the focus: it comes back at the end
    btn.disabled = true;
    btn.setAttribute('aria-busy', 'true'); // stays blue while the run is going
    prog.classList.remove('hidden');
    prog.innerHTML = D.method.map((m, i) => `<li class="flex items-center gap-2 text-ice/45" data-p="${i}">${stateMark('todo')}${esc(m.name)}</li>`).join('');
    D.method.forEach((m, i) => setTimeout(() => {
      const li = prog.querySelector(`[data-p="${i}"]`);
      li.classList.remove('text-ice/45');
      li.innerHTML = `${stateMark(m.id === 'gate' ? 'blocked' : m.id === 'exclusions' ? 'attention' : 'done')}${esc(m.name)}${m.id === 'gate' ? '<span class="text-xs text-ice/55">· blocked, run stays illustrative</span>' : ''}`;
      if (i === D.method.length - 1) {
        const id = `RUN-OF-${Math.random().toString(16).slice(2, 12).padEnd(10, '0').toUpperCase()}`;
        runs.unshift({ ...runs[0], id, plan: plan.id, planVersion: plan.version, when: SG.nowStamp(), by: SG.currentUser().name });
        current = id;
        renderRunPick(); renderResults();
        btn.disabled = false;
        btn.removeAttribute('aria-busy');
        if (focused && document.activeElement === document.body) btn.focus({ preventScroll: true });
        SG.toast(`${id} finished. Illustrative: 0 eligible, 1 unknown.`, { tone: 'success' });
        tidy = setTimeout(() => prog.classList.add('hidden'), 2500);
      }
    }, 350 * (i + 1)));
  });

  SG.initTabs(document.querySelector('[data-tabs]'));
  renderRunPick(); renderResults();
})();
