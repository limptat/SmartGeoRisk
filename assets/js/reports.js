/* ──────────────────────────────────────────────────────────────────────────
   Step 7 · Reports (prototype)
   Angular: ReportsPage with <app-exports> (grouped by when each becomes available), <app-reproducibility>, <app-audit-log>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, fmtShort } = SG;
  const { ready } = SG.initShell({ page: 'reports', context: 'study', step: 'reports' });
  if (!ready) return;

  const GROUPS = [
    ['ready', 'Ready now', 'Watermarked as illustrative.'],
    ['run', 'After a risk run', 'These come from a risk run of the study, which hasn\'t been made yet.'],
    ['s5', 'From S5', 'Only once the engineering approver approves the study for engineering verification.'],
  ];
  document.querySelector('[data-exports]').innerHTML = GROUPS.map(([key, title, note]) => {
    const list = D.exportsList.filter((x) => x.when === key);
    return `<section class="panel overflow-hidden" aria-label="${title}">
      <div class="panel-head"><div><h2 class="panel-title">${title} <span class="ml-1 font-mono text-sm font-normal text-ice/45">${list.length}</span></h2><p class="panel-sub">${note}</p></div></div>
      <ul class="divide-y divide-ice/[0.07] light:divide-ice/10">${list.map((x) => `
        <li class="flex items-center gap-4 px-5 py-3.5">
          <span class="grid h-8 w-12 shrink-0 place-items-center rounded-md border border-ice/12 font-mono text-[11px] font-medium text-ice/70">${x.format}</span>
          <span class="min-w-0 flex-1"><span class="block font-medium">${esc(x.name)}</span><span class="block text-sm text-ice/55">${esc(x.detail)}</span></span>
          ${key === 'ready'
            ? `<button type="button" class="btn btn-secondary btn-sm" data-export="${esc(x.name)}">${icon('download', 'size-3.5')}${x.format === 'HTML' || x.format === 'PNG' ? 'Open' : 'Download'}</button>`
            : `<span class="inline-flex items-center gap-1.5 text-xs text-ice/50">${icon('lock', 'size-3.5')}${key === 'run' ? 'Needs a risk run' : 'From S5'}</span>`}
        </li>`).join('')}</ul>
    </section>`;
  }).join('');
  document.querySelector('[data-exports]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-export]'); if (b) SG.toast(`${b.dataset.export}: export recorded in the audit log (prototype, no file).`);
  });

  // Snapshot of the run
  const r = D.runs.find((x) => x.engine);
  const hash = (v) => `<span class="inline-flex items-center gap-1 font-mono text-[13px]">${esc(v)}<button type="button" class="btn btn-ghost btn-icon btn-sm -my-1 size-7" data-copy="${esc(v)}" aria-label="Copy" data-tip="Copy">${icon('copy', 'size-3.5')}</button></span>`;
  document.querySelector('[data-snapshot]').innerHTML = `
    <dt>Run</dt><dd>${hash(r.id)}</dd>
    <dt>Created (UTC)</dt><dd class="font-mono text-[13px]">${r.created}+00:00</dd>
    <dt>Mode</dt><dd><span class="pill pill-sm pill-warn">Illustrative</span></dd>
    <dt>Criteria set</dt><dd class="font-mono text-[13px]">${esc(r.criteria)} (draft)</dd>
    <dt>Suitability rule</dt><dd>The worst criterion decides, no weights</dd>
    <dt>Engine</dt><dd>${hash(r.engine)}<span class="mt-0.5 flex items-center gap-1 text-xs text-aqua">${icon('check', 'size-3')}Matches the approved toolbox</span></dd>
    <dt>Data manifest</dt><dd>${hash(r.manifest)}</dd>
    <dt>Random seed</dt><dd class="font-mono text-[13px]">${r.seed}</dd>`;

  // Audit log
  document.querySelector('[data-audit-sub]').innerHTML = `<span class="inline-flex items-center gap-1.5 text-aqua">${icon('shield', 'size-3.5')}Hash chain intact</span> · ${D.audit.events} events. Nobody can edit or delete an event, administrators included.`;
  const kindOf = (e) => (e.tone === 'alert' ? 'access' : /package|report|upload/i.test(e.what) ? 'data' : 'run');
  let kind = 'all';
  const renderAudit = () => {
    document.querySelector('[data-audit]').innerHTML = D.history.filter((e) => kind === 'all' || kindOf(e) === kind).map((e) => `
      <tr><td class="text-sm whitespace-nowrap text-ice/70">${fmtShort(e.when)}</td>
      <td class="text-sm whitespace-nowrap">${esc(e.who)}<span class="block text-xs text-ice/50">${esc(e.role)}</span></td>
      <td class="min-w-[16rem] text-sm"><span class="${e.tone === 'alert' ? 'text-alert' : ''}">${esc(e.what)}</span><span class="block text-xs text-ice/55">${esc(e.detail)}</span></td></tr>`).join('');
  };
  document.querySelector('[data-audit-filter]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kind]'); if (!b) return;
    kind = b.dataset.kind;
    document.querySelectorAll('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderAudit();
  });
  renderAudit();
})();
