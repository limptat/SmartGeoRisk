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
      <div class="panel-head"><div><h2 class="panel-title">${title} <span class="count ml-1.5">${list.length}</span></h2><p class="panel-sub">${note}</p></div></div>
      <ul class="divide-y divide-ice/[0.07] light:divide-ice/10">${list.map((x) => {
        const available = key === 'ready';
        const opens = x.format === 'HTML' || x.format === 'PNG'; // viewed in the browser; the rest are files to download
        // Ready: one icon button, Open or Download, named in full for screen readers and in short in the tooltip.
        // Locked: the row is quieter and a lock stands where the button would be; the group's heading says why.
        const action = available
          ? SG.iconButton(opens ? 'external' : 'download', `${opens ? 'Open' : 'Download'} ${x.name}, ${x.format}`, { tip: opens ? 'Open' : `Download ${x.format}`, attrs: `data-export="${esc(x.name)}"` })
          : `<span class="grid size-8 shrink-0 place-items-center text-ice/40" role="img" aria-label="Locked: ${key === 'run' ? 'needs a risk run' : 'available from S5'}" data-tip="${key === 'run' ? 'Needs a risk run' : 'From S5'}" data-tip-left>${icon('lock', 'size-4')}</span>`;
        return `
        <li class="flex items-center gap-4 px-5 py-3.5">
          <span class="grid h-8 w-12 shrink-0 place-items-center rounded-md border font-mono text-[11px] font-medium ${available ? 'border-ice/15 text-ice/75' : 'border-dashed border-ice/12 text-ice/45'}">${x.format}</span>
          <span class="min-w-0 flex-1"><span class="block font-medium ${available ? '' : 'text-ice/65'}">${esc(x.name)}</span><span class="block text-sm ${available ? 'text-ice/55' : 'text-ice/45'}">${esc(x.detail)}</span></span>
          ${action}
        </li>`;
      }).join('')}</ul>
    </section>`;
  }).join('');
  document.querySelector('[data-exports]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-export]'); if (b) SG.toast(`${b.dataset.export}: export recorded in the audit log (prototype, no file).`);
  });

  // Snapshot of the run
  const r = D.runs.find((x) => x.engine);
  const hash = (v, what) => `<span class="inline-flex items-center gap-1 font-mono text-[13px]">${esc(v)}<button type="button" class="btn btn-ghost btn-icon btn-sm -my-1 size-7" data-copy="${esc(v)}" aria-label="Copy ${what}" data-tip="Copy ${what}">${icon('copy', 'size-3.5')}</button></span>`;
  document.querySelector('[data-snapshot]').innerHTML = `
    <dt>Run</dt><dd>${hash(r.id, 'run ID')}</dd>
    <dt>Created (UTC)</dt><dd class="font-mono text-[13px]">${r.created}+00:00</dd>
    <dt>Mode</dt><dd><span class="pill pill-sm pill-warn">Illustrative</span></dd>
    <dt>Criteria set</dt><dd class="font-mono text-[13px]">${esc(r.criteria)} (draft)</dd>
    <dt>Suitability rule</dt><dd>The worst criterion decides, no weights</dd>
    <dt>Engine</dt><dd>${hash(r.engine, 'engine version')}<span class="mt-0.5 flex items-center gap-1 text-xs text-ok">${icon('check', 'size-3')}Matches the approved toolbox</span></dd>
    <dt>Data manifest</dt><dd>${hash(r.manifest, 'manifest hash')}</dd>
    <dt>Random seed</dt><dd class="font-mono text-[13px]">${r.seed}</dd>`;

  // Audit log
  document.querySelector('[data-audit-integrity]').innerHTML = `${icon('shield', 'size-3.5')}Hash chain intact`;
  document.querySelector('[data-audit-sub]').textContent = `${D.audit.events} events. Nobody can edit or delete an event, administrators included.`;
  const kindOf = (e) => (e.tone === 'alert' ? 'access' : /package|report|upload/i.test(e.what) ? 'data' : 'run');
  let kind = 'all';
  const renderAudit = () => {
    document.querySelector('[data-audit]').innerHTML = D.history.filter((e) => kind === 'all' || kindOf(e) === kind).map((e) => `
      <tr><td class="text-sm whitespace-nowrap text-ice/70">${fmtShort(e.when)}</td>
      <td class="text-sm whitespace-nowrap">${SG.person(e.who)}<span class="block text-xs text-ice/50">${esc(e.role)}</span></td>
      <td class="min-w-[16rem] text-sm"><span class="${e.tone === 'alert' ? 'text-alert' : ''}">${esc(e.what)}</span><span class="block text-xs text-ice/55">${SG.names(e.detail)}</span></td></tr>`).join('');
  };
  document.querySelector('[data-audit-filter]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-kind]'); if (!b) return;
    kind = b.dataset.kind;
    document.querySelectorAll('[data-kind]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    renderAudit();
  });
  renderAudit();
})();
