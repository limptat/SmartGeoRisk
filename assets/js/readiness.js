/* ──────────────────────────────────────────────────────────────────────────
   Step 1 · Data (prototype)
   Angular: DataPage with <app-evidence-gate>, <app-dataset-catalogue>, <app-uploads>, <app-upload-dialog>, <app-release-dialog>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, fmtShort, redraw } = SG;
  const { ready } = SG.initShell({ page: 'data', context: 'study', step: 'data' });
  if (!ready) return;

  const canUpload = SG.can('upload-data');
  const canRelease = SG.can('release-data');
  document.querySelector('[data-actions]').innerHTML = canUpload
    ? `<button type="button" class="btn btn-primary" data-open-upload>${icon('upload')}Upload data</button>`
    : SG.note(`Data is uploaded by ${SG.whoCan('upload-data')}.`, { cls: 'max-w-xs' });

  const uploads = D.uploads.map((u) => ({ ...u }));
  const mand = D.gate.filter((g) => g.need === 'Mandatory');
  const cond = D.gate.filter((g) => g.need === 'Conditional');
  // "4 valid · 2 missing · 1 partial", with the words that need attention in their tone
  const TALLY_TONE = { missing: 'text-alert', partial: 'text-warn' };
  const tally = (list) => ['valid', 'missing', 'partial'].map((k) => [k, list.filter((g) => g.status === k).length]).filter(([, n]) => n)
    .map(([k, n]) => `<span class="${TALLY_TONE[k] || ''}">${n} ${SG.STATUS[k][0].toLowerCase()}</span>`).join(' · ');

  function summary() {
    const q = uploads.filter((u) => u.status === 'quarantine').length;
    const valid = (list) => list.filter((g) => g.status === 'valid').length;
    const rest = (list) => tally(list.filter((g) => g.status !== 'valid')) || 'all valid';
    document.querySelector('[data-summary]').innerHTML = SG.statStrip([
      { label: 'Mandatory items valid', icon: 'shield', value: valid(mand), of: mand.length, note: rest(mand) },
      { label: 'Conditional items valid', icon: 'sliders', value: valid(cond), of: cond.length, note: rest(cond) },
      { label: 'Datasets valid', icon: 'database', value: valid(D.datasets), of: D.datasets.length, note: D.datasets.length - valid(D.datasets) ? `<span class="text-warn">${D.datasets.length - valid(D.datasets)} partial</span>` : 'all valid' },
      { label: 'Uploads waiting for release', icon: 'clock', value: q, of: uploads.length, note: q ? 'in quarantine' : 'nothing waiting', tone: q ? 'warn' : '' },
    ]);
    document.querySelector('[data-n="gate"]').textContent = D.gate.length;
    document.querySelector('[data-n="datasets"]').textContent = D.datasets.length;
    document.querySelector('[data-n="uploads"]').textContent = uploads.length;
  }

  // Evidence gate
  document.querySelector('[data-gate]').innerHTML = D.gate.map((g) => `
    <tr>
      <td><span class="font-medium">${esc(g.name)}</span>${g.note ? `<span class="block text-xs text-ice/55">${esc(g.note)}</span>` : ''}</td>
      <td class="text-sm text-ice/70">${g.need}</td>
      <td class="font-mono text-sm">${g.grade}</td>
      <td>${statusPill(g.status)}</td>
      <td class="w-px text-right">${g.status === 'missing' && canUpload ? SG.iconButton('upload', `Upload ${g.name}`, { tip: 'Upload', attrs: `data-open-upload data-fill="${esc(g.name)}"` }) : ''}</td>
    </tr>`).join('');
  document.querySelector('[data-grades]').innerHTML = D.evidenceGrades.map((g) => `
    <li class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md bg-ice/[0.07] font-mono text-xs font-semibold">${g.grade}</span><span class="text-ice/75">${esc(g.text)}</span></li>`).join('');

  // Datasets
  const dsBody = document.querySelector('[data-datasets]');
  const renderDatasets = (q = '') => {
    const list = D.datasets.filter((d) => !q || `${d.name} ${d.source} ${d.id}`.toLowerCase().includes(q));
    dsBody.innerHTML = list.map((d) => `
      <tr>
        <td class="min-w-[16rem]"><span class="font-medium">${esc(d.name)}</span><span class="block text-xs text-ice/55">${esc(d.source)}</span></td>
        <td>${statusPill(d.status, { label: d.note && d.status === 'partial' ? d.note : undefined })}</td>
        <td class="font-mono text-sm">${d.grade}</td>
        <td class="text-sm text-ice/70">${d.type}</td>
        <td class="text-sm text-ice/70">${d.display ? 'Display only' : 'Analysis'}</td>
        <td class="font-mono text-xs whitespace-nowrap text-ice/55">${d.id}</td>
      </tr>`).join('') || '<tr><td colspan="6" class="py-10 text-center text-sm text-ice/55">No datasets match.</td></tr>';
  };
  document.querySelector('[data-ds-search]').addEventListener('input', (e) => renderDatasets(e.target.value.trim().toLowerCase()));

  // Uploads
  const upBody = document.querySelector('[data-uploads]');
  const renderUploads = () => {
    redraw(upBody, uploads.map((u, i) => `
      <tr>
        <td class="min-w-[18rem]"><span class="font-mono text-xs text-ice/55">${u.id}</span><span class="block font-medium break-all">${esc(u.file)}</span><span class="block text-xs text-ice/55">${esc(u.kind)}${u.reports !== 'None' ? ` · reports: ${esc(u.reports)}` : ''}</span></td>
        <td class="text-sm text-ice/70">${esc(u.qc)}</td>
        <td>${statusPill(u.status)}${u.status === 'released' ? '<span class="mt-1 block font-mono text-xs text-ice/50">in USR-OFF-24ADE6</span>' : ''}</td>
        <td class="text-sm whitespace-nowrap text-ice/70">${SG.person(u.by)}<span class="block text-xs text-ice/50">${fmtShort(u.when)}</span></td>
        <td class="text-right whitespace-nowrap">${u.status === 'quarantine'
          ? (canRelease ? `<button type="button" class="btn btn-secondary btn-sm" data-release="${i}">Release</button> <button type="button" class="btn btn-ghost btn-sm" data-reject="${i}">Reject</button>`
                        : SG.note(`Released by ${SG.whoCan('release-data')}.`, { cls: 'whitespace-normal' }))
          : ''}</td>
      </tr>`).join(''));
    summary();
  };

  // Upload dialog
  const upDialog = document.querySelector('[data-upload-dialog]');
  const upForm = document.querySelector('[data-upload-form]');
  const fileName = upForm.querySelector('[data-file-name]');
  const fileHint = fileName.textContent;
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-upload]'); if (!b) return;
    upForm.reset(); fileName.textContent = fileHint;
    if (b.dataset.fill) { upForm.elements.kind.value = 'single'; [...upForm.elements.fills.options].forEach((o) => { if (b.dataset.fill.startsWith(o.text.split(' (')[0])) o.selected = true; }); }
    upDialog.showModal();
  });
  const fileInput = upForm.querySelector('[data-file]');
  fileInput.addEventListener('change', () => { fileName.textContent = fileInput.files[0]?.name || fileHint; });
  // Drop a file on the box. Dropped beside it, the file is ignored (the browser would leave the page and open it)
  const dropBox = fileInput.closest('label');
  const over = (on) => dropBox.toggleAttribute('data-over', on);
  for (const type of ['dragover', 'drop']) upDialog.addEventListener(type, (e) => e.preventDefault());
  dropBox.addEventListener('dragover', () => over(true));
  dropBox.addEventListener('dragleave', (e) => { if (!dropBox.contains(e.relatedTarget)) over(false); });
  dropBox.addEventListener('drop', (e) => {
    over(false);
    if (!e.dataTransfer.files.length) return;
    fileInput.files = e.dataTransfer.files;
    fileInput.dispatchEvent(new Event('change'));
  });
  upForm.addEventListener('submit', () => {
    const f = fileInput.files[0];
    const kind = upForm.elements.kind.value === 'package' ? 'Survey package' : 'Single dataset';
    const id = `PKG-${Math.random().toString(16).slice(2, 10).padEnd(8, '0').toUpperCase()}`;
    uploads.unshift({ id, file: f?.name || (kind === 'Survey package' ? 'survey_package.zip' : 'dataset.gpkg'), kind, reports: 'None', qc: 'Waiting for release', status: 'quarantine', by: SG.currentUser().name, when: SG.nowStamp() });
    renderUploads();
    tabs.select('uploads');
    SG.toast(`${id} checked and held in quarantine`, { tone: 'success' });
  });

  // Release and reject
  const relDialog = document.querySelector('[data-release-dialog]');
  const relForm = document.querySelector('[data-release-form]');
  let releasing = null;
  upBody.addEventListener('click', (e) => {
    const r = e.target.closest('[data-release]');
    if (r) { releasing = +r.dataset.release; relForm.reset(); relDialog.querySelector('[data-release-id]').textContent = uploads[releasing].id; relDialog.showModal(); }
    const x = e.target.closest('[data-reject]');
    if (x) { const u = uploads[+x.dataset.reject]; u.status = 'rejected'; u.qc = 'Rejected'; renderUploads(); SG.toast(`${u.id} rejected. It won't be used.`); }
  });
  relForm.addEventListener('submit', (e) => {
    if (!relForm.elements.reason.value.trim()) { e.preventDefault(); relForm.elements.reason.focus(); return; }
    const u = uploads[releasing]; u.status = 'released'; u.qc = 'Released with reason';
    renderUploads();
    SG.toast(`${u.id} released into USR-OFF-24ADE6`, { tone: 'success' });
  });

  const tabs = SG.initTabs(document.querySelector('[data-tabs]'));
  renderDatasets();
  renderUploads();
})();
