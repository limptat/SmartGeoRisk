/* ──────────────────────────────────────────────────────────────────────────
   Marine · Handover (prototype)
   Angular: HandoverPage with <app-marine-stages>, <app-practicality>, <app-alternative-requests>, <app-rig-move-record>,
   <app-specialist-feedback>, <app-transmittal>, <app-screening-history>, <app-external-references>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { esc, statusPill, fmtShort, stateMark, redraw } = SG;
  const { user, ready } = SG.initShell({ page: 'handover', context: 'marine', title: 'Handover' });
  if (!ready) return;

  // The four stages
  document.querySelector('[data-stages]').innerHTML = D.marineStages.map((s, i) => `
    <li class="panel p-4 ${i ? 'border-dashed' : ''}">
      <div class="flex items-center gap-2"><span class="grid size-6 place-items-center rounded-full bg-ice/[0.07] font-mono text-xs">${i + 1}</span>${stateMark(i ? 'todo' : 'attention')}</div>
      <p class="mt-3 font-semibold">${esc(s.name)}</p>
      <p class="mt-0.5 text-sm text-ice/70">${esc(s.state)}</p>
      <p class="mt-2 text-xs text-ice/50">${esc(s.note)}</p>
    </li>`).join('');

  const disabledNote = (action) => SG.note(`Recorded by ${SG.whoCan(action)}.`, { cls: 'mt-2' });

  // Practicality statement
  const prac = document.querySelector('[data-practicality]');
  const canPrac = SG.can('practicality');
  const renderPrac = (saved) => {
    redraw(prac, `
      ${saved ? `<div class="mb-5 rounded-xl bg-ok/[0.08] p-4 text-sm"><p class="font-semibold">${esc(saved.assessment)} · ${SG.person(user.name)}</p><p class="mt-1 text-ice/75">${esc(saved.text)}</p><p class="mt-1 text-xs text-ice/50">Just now</p></div>` : '<p class="mb-4 text-sm text-ice/55">No statement recorded yet.</p>'}
      <form class="space-y-4" data-prac-form>
        <div><label for="prac-a" class="field-label">Assessment</label>
          <select id="prac-a" name="assessment" class="field mt-1.5" ${canPrac ? '' : 'disabled'}><option>Workable</option><option>Workable with conditions</option><option>Not workable</option></select></div>
        <div><label for="prac-t" class="field-label">Statement</label>
          <textarea id="prac-t" name="text" rows="3" class="field mt-1.5 h-auto py-2" placeholder="Approach, anchor-handling sequence, weather window, simultaneous operations" ${canPrac ? '' : 'disabled'}></textarea></div>
        <button type="submit" class="btn btn-primary" ${canPrac ? '' : 'disabled'}>Record statement</button>
        ${canPrac ? '' : disabledNote('practicality')}
      </form>`);
    prac.querySelector('[data-prac-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!f.text.value.trim()) { f.text.focus(); return; }
      renderPrac({ assessment: f.assessment.value, text: f.text.value.trim() });
      SG.toast('Practicality statement recorded', { tone: 'success' });
    });
  };
  renderPrac();

  // Alternative position requests
  const alt = document.querySelector('[data-alternatives]');
  const canAlt = SG.can('request-alternative');
  const requests = [];
  const renderAlt = () => {
    redraw(alt, `
      <div class="scroll-thin overflow-x-auto"><table class="tbl"><thead><tr><th scope="col">Lines</th><th scope="col">Reason</th><th scope="col">By</th><th scope="col">Status</th></tr></thead>
        <tbody>${requests.length ? requests.map((r) => `<tr><td class="font-mono text-sm">${esc(r.lines)}</td><td class="text-sm">${esc(r.reason)}</td><td class="text-sm whitespace-nowrap">${SG.person(r.by)}</td><td>${statusPill('in-review', { label: 'With the mooring engineer' })}</td></tr>`).join('')
          : '<tr><td colspan="4" class="py-6 text-center text-sm text-ice/55">No requests yet.</td></tr>'}</tbody></table></div>
      <form class="grid gap-3 border-t border-ice/[0.07] p-5 sm:grid-cols-[9.5rem_minmax(0,1fr)_auto] sm:items-end light:border-ice/10" data-alt-form>
        <div><label for="alt-l" class="field-label">Lines</label><input id="alt-l" name="lines" class="field mt-1.5 font-mono" placeholder="e.g. A3, A5" ${canAlt ? '' : 'disabled'} /></div>
        <div><label for="alt-r" class="field-label">Reason</label><input id="alt-r" name="reason" class="field mt-1.5" placeholder="e.g. Clear of MP-02 lines, shorter run for the AHTS" ${canAlt ? '' : 'disabled'} /></div>
        <button type="submit" class="btn btn-secondary" ${canAlt ? '' : 'disabled'}>Send request</button>
      </form>
      ${canAlt ? '' : SG.note(`Requested by ${SG.whoCan('request-alternative')}.`, { cls: '-mt-3 px-5 pb-4' })}`);
    alt.querySelector('[data-alt-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!f.lines.value.trim()) { f.lines.focus(); return; }
      requests.push({ lines: f.lines.value.trim(), reason: f.reason.value.trim() || 'No reason given', by: user.name });
      renderAlt();
      SG.toast('Request sent. The mooring engineer has a new task.', { tone: 'success' });
    });
  };
  renderAlt();

  // Rig move record
  const move = document.querySelector('[data-rigmove]');
  const canMove = SG.can('rig-move-record');
  const renderMove = (rec) => {
    document.querySelector('[data-lead]').innerHTML = rec ? statusPill('valid', { label: 'Record started' }) : statusPill('nodata', { tip: false, label: 'No move record yet' });
    redraw(move, `
      <dl class="kv mb-5"><dt>Mobilisation</dt><dd>${rec ? esc(rec.date) : '<span class="text-ice/50">Not set</span>'}</dd><dt>Approval route</dt><dd>${rec ? esc(rec.route) : '<span class="text-ice/50">Not set</span>'}</dd><dt>Unit</dt><dd>${rec ? esc(rec.unit) : '<span class="text-ice/50">Not set</span>'}</dd></dl>
      <form class="grid gap-4 sm:grid-cols-3" data-move-form>
        <div><label for="mv-d" class="field-label">Mobilisation date</label><input id="mv-d" name="date" type="date" class="field mt-1.5" ${canMove ? '' : 'disabled'} /></div>
        <div><label for="mv-r" class="field-label">Approval route</label><input id="mv-r" name="route" class="field mt-1.5" placeholder="e.g. Marine coordinator" ${canMove ? '' : 'disabled'} /></div>
        <div><label for="mv-u" class="field-label">Unit</label><select id="mv-u" name="unit" class="field mt-1.5" ${canMove ? '' : 'disabled'}>${D.fleet.map((f) => `<option>${esc(f.name)}</option>`).join('')}</select></div>
        <div class="sm:col-span-3"><button type="submit" class="btn btn-primary" ${canMove ? '' : 'disabled'}>Save move record</button>${canMove ? '' : disabledNote('rig-move-record')}</div>
      </form>`);
    move.querySelector('[data-move-form]').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.target;
      if (!f.date.value) { f.date.focus(); return; }
      renderMove({ date: SG.fmtDate(`${f.date.value}T00:00`), route: f.route.value || 'Not set', unit: f.unit.value });
      SG.toast('Rig move record saved', { tone: 'success' });
    });
  };
  renderMove();

  // Specialist feedback
  const fb = document.querySelector('[data-feedback]');
  const canAsk = ['gis-analyst', 'mooring-engineer', 'marine'].includes(user.role);
  fb.innerHTML = `
    <p class="text-sm text-ice/55" data-thread>No exchanges yet.</p>
    <form class="mt-4 space-y-3" data-fb-form>
      <label for="fb-t" class="field-label">What should the specialist look at? <span class="font-normal text-ice/45">(optional)</span></label>
      <textarea id="fb-t" name="text" rows="2" class="field h-auto py-2" ${canAsk ? '' : 'disabled'}></textarea>
      <button type="submit" class="btn btn-secondary" ${canAsk ? '' : 'disabled'}>Ask for a review of version 1</button>
      ${canAsk ? '' : SG.note('Asked by a GIS analyst, the mooring engineer or the marine captain.')}
    </form>`;
  fb.querySelector('[data-fb-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    fb.querySelector('[data-thread]').outerHTML = `<div class="rounded-xl bg-ice/[0.04] p-3.5 text-sm" data-thread><p class="font-medium">${SG.person(user.name)} asked ${SG.person('Umar Hadhif')}</p><p class="mt-0.5 text-ice/70">${esc(e.target.text.value.trim() || 'Please review SCN-OF-002 version 1.')}</p><p class="mt-1 text-xs text-ice/50">Just now · waiting for a reply</p></div>`;
    e.target.reset();
    SG.toast('Review requested from the geohazards specialist', { tone: 'success' });
  });

  // Screening history
  if (!SG.canOpen('screening.html')) document.querySelector('[data-open-screening]').remove();
  document.querySelector('[data-runs]').innerHTML = D.runs.map((r) => `
    <tr><td class="font-mono text-sm">${r.id}</td><td class="font-mono text-sm whitespace-nowrap">${r.plan} v${r.planVersion}</td><td class="text-sm">${esc(r.summary)}<span class="block text-xs text-warn">${r.mode}</span></td><td class="text-sm whitespace-nowrap text-ice/70">${fmtShort(r.when)}</td></tr>`).join('');
})();
