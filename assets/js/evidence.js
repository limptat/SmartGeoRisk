/* ──────────────────────────────────────────────────────────────────────────
   Step 2 · Evidence (prototype)
   Angular: EvidencePage with <app-evidence-register> (filters + table), <app-evidence-detail> (verify, amend, reject),
   <app-source-report> and <app-ai-detections>. Decisions call EvidenceService and are written to the audit log.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, redraw } = SG;
  const { ready } = SG.initShell({ page: 'evidence', context: 'study', step: 'evidence' });
  if (!ready) return;

  const canVerify = SG.can('verify-evidence');
  const items = D.evidence.map((e) => ({ ...e }));
  const counts = { ...D.evidenceCounts };
  const report = D.reports[0];
  let filter = 'all', selected = items.find((i) => i.state === 'review')?.id || items[0].id, suggestions = false;

  document.querySelector('[data-actions]').innerHTML = `
    <button type="button" class="btn btn-secondary" data-suggest>${icon('sparkles', 'size-4 text-electric light:text-sea')}Get AI suggestions</button>
    ${SG.can('upload-data') ? `<a href="readiness.html#uploads" class="btn btn-primary">${icon('upload')}Add a report</a>` : ''}`;
  if (!canVerify) document.querySelector('[data-role-note]').innerHTML = `
    ${SG.note(`You can read the evidence. Verifying it is done by ${SG.whoCan('verify-evidence')}.`, { cls: 'mt-4' })}`;

  const FILTERS = [['all', 'All'], ['unverified', 'Unverified'], ['review', 'Needs specialist'], ['verified', 'Verified'], ['rejected', 'Rejected'], ['insufficient', 'Not enough evidence']];
  const total = () => Object.values(counts).reduce((a, b) => a + b, 0);
  function renderFilters() {
    redraw(document.querySelector('[data-filters]'), FILTERS.map(([k, l]) => `<button type="button" class="chip" aria-pressed="${k === filter}" data-filter="${k}">${l} <span class="chip-count">${k === 'all' ? total() : counts[k]}</span></button>`).join(''));
  }
  const AI = { 'EV-001': 'Buried channel · likely', 'EV-002': 'Boulders · likely', 'EV-003': 'Boulders · possible', 'EV-004': 'Buried channel · possible', 'EV-005': 'Buried channel · likely', 'EV-006': 'Boulders · likely', 'EV-007': 'Buried channel · likely', 'EV-008': 'Buried channel · possible' };

  function renderRows() {
    const list = items.filter((i) => filter === 'all' || i.state === filter);
    redraw(document.querySelector('[data-rows]'), list.map((i) => `
      <tr data-row="${i.id}" tabindex="0" aria-selected="${i.id === selected}">
        <td class="whitespace-nowrap"><span class="font-mono text-sm">${i.id}</span><span class="block text-xs text-ice/55">${esc(i.kind)} · ${esc(i.topic.toLowerCase())}</span></td>
        <td class="min-w-[14rem]"><q class="text-ice/85">${esc(i.quote)}</q><span class="mt-1 block text-xs text-ice/50">${i.doc} · page ${i.page}${suggestions ? ` · <span class="text-electric light:text-sea">AI: ${AI[i.id]}</span>` : ''}</span></td>
        <td class="text-sm whitespace-nowrap text-ice/60">${statusPill('nodata', { label: 'Not located', tip: 'Add a position (KP or coordinates) to use it' })}</td>
        <td class="whitespace-nowrap">${statusPill(i.state)}</td>
      </tr>`).join('') || `<tr><td colspan="4" class="py-10 text-center text-sm text-ice/55">No items in this state in the sample.</td></tr>`);
    document.querySelector('[data-showing]').textContent = `This prototype shows a sample of ${items.length} of the ${total()} items extracted from ${report.id}.`;
  }

  function renderDetail() {
    const i = items.find((x) => x.id === selected);
    if (!i) {   // the filter lists nothing: no item to show
      redraw(document.querySelector('[data-detail]'), `
        <div class="empty py-12"><span class="empty-icon">${icon('file', 'size-6')}</span>
          <p class="mt-4 font-semibold">No item selected</p>
          <p class="mt-1 max-w-xs text-sm text-ice/60">Pick another state above to see its items.</p></div>`);
      return;
    }
    // The state it is already in is not on offer
    const btn = (action, label, kind, ic) => `<button type="button" class="btn btn-${kind} btn-sm" data-act="${action}" ${canVerify && action !== i.state ? '' : 'disabled'}>${ic ? icon(ic, 'size-3.5') : ''}${label}</button>`;
    redraw(document.querySelector('[data-detail]'), `
      <div class="panel-head"><h2 class="panel-title"><span class="font-mono">${i.id}</span></h2>${statusPill(i.state)}</div>
      <div class="p-5">
        <blockquote class="border-l-2 border-electric/60 pl-4 text-[15px] leading-relaxed light:border-sea/60">${esc(i.quote)}</blockquote>
        <dl class="kv mt-5">
          <dt>Source</dt><dd>${i.doc} · page ${i.page}<span class="block text-xs text-ice/55">${esc(report.title)}</span></dd>
          <dt>Statement</dt><dd>${esc(i.kind)} about ${esc(i.topic.toLowerCase())}</dd>
          <dt>Position</dt><dd>Not located on the map<span class="block text-xs text-ice/55">Add a position (KP or coordinates) to use it in screening.</span></dd>
          ${suggestions ? `<dt>AI suggestion</dt><dd class="text-electric light:text-sea">${AI[i.id]}<span class="block text-xs text-ice/55">A suggestion only. It isn't evidence.</span></dd>` : ''}
        </dl>
        <div class="mt-6 flex flex-wrap gap-2">
          ${btn('verified', 'Verify', 'primary', 'check')}${btn('amend', 'Amend', 'secondary')}${btn('review', 'Needs specialist', 'secondary')}${btn('rejected', 'Reject', 'danger')}
        </div>
        ${SG.note(canVerify ? 'Check the quote, values, units and position against the report page first.' : `Verified by ${SG.whoCan('verify-evidence')}.`, { cls: 'mt-3' })}
      </div>`);
  }

  document.querySelector('[data-report]').innerHTML = `
    <p class="text-xs font-medium text-ice/55">Source report</p>
    <h2 class="mt-1 font-semibold">${esc(report.title)}</h2>
    <p class="font-mono text-xs text-ice/55">${report.id}</p>
    <dl class="kv mt-4">
      <dt>Pages</dt><dd>${report.pages} · ${esc(report.text.toLowerCase())}</dd>
      <dt>Coordinates</dt><dd class="text-warn">CRS not stated in the report</dd>
      <dt>Extracted</dt><dd>${report.items} items by ${SG.person(report.by)}</dd>
      <dt>On the map</dt><dd>${report.unlocated} findings not located yet</dd>
    </dl>`;

  // Decisions
  const dlg = document.querySelector('[data-decide-dialog]');
  const form = document.querySelector('[data-decide-form]');
  let pending = null;
  function decide(state, note, word = SG.STATUS[state][0].toLowerCase()) {
    const i = items.find((x) => x.id === selected);
    counts[i.state]--; counts[state]++;
    i.state = state;
    renderFilters(); renderRows(); renderDetail();
    SG.toast(`${i.id}: ${word}${note ? ', note recorded' : ''}`, { tone: state === 'verified' ? 'success' : 'info' });
  }
  document.querySelector('[data-detail]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const act = b.dataset.act;
    if (act === 'verified' || act === 'review') { decide(act); return; }
    pending = act;
    form.reset();
    dlg.querySelector('[data-decide-title]').textContent = act === 'rejected' ? `Reject ${selected}?` : `Amend ${selected}`;
    dlg.querySelector('[data-decide-text]').textContent = act === 'rejected'
      ? 'A rejected item is never used as evidence. Say why, so others can follow the decision.'
      : 'Correct the statement, values or position. The original extraction is kept in the history.';
    dlg.querySelector('[data-decide-ok]').textContent = act === 'rejected' ? 'Reject' : 'Save and verify';
    dlg.showModal();
  });
  form.addEventListener('submit', (e) => {
    if (!form.elements.note.value.trim()) { e.preventDefault(); form.elements.note.focus(); return; }
    if (pending === 'rejected') decide('rejected', true); else decide('verified', true, 'amended and verified');
  });

  document.querySelector('[data-filters]').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]'); if (!b) return;
    filter = b.dataset.filter;
    // The detail follows the list: keep the item if it is still listed, or show the first one that is
    const listed = items.filter((i) => filter === 'all' || i.state === filter);
    if (!listed.some((i) => i.id === selected)) selected = listed[0]?.id || null;
    renderFilters(); renderRows(); renderDetail();
  });
  const rows = document.querySelector('[data-rows]');
  rows.addEventListener('click', (e) => { const r = e.target.closest('[data-row]'); if (r) { selected = r.dataset.row; renderRows(); renderDetail(); } });
  document.querySelector('[data-suggest]').addEventListener('click', (e) => {
    suggestions = true; e.currentTarget.disabled = true;
    renderRows(); renderDetail();
    SG.toast('AI suggestions added. They are suggestions, not evidence.');
  });

  SG.initTabs(document.querySelector('[data-tabs]'));
  renderFilters(); renderRows(); renderDetail();
})();
