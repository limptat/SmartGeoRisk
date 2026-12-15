/* ──────────────────────────────────────────────────────────────────────────
   Step 4 · Criteria (prototype)
   Angular: CriteriaPage with <app-criteria-set> (approve / return, engineering approver only), <app-method-steps>,
   <app-exclusions>, <app-suitability-limits>, <app-risk-matrix>, <app-confidence>, <app-measures>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, stateMark } = SG;
  const { ready } = SG.initShell({ page: 'criteria', context: 'study', step: 'criteria' });
  if (!ready) return;

  // Approve or return the set (engineering approver), or edit it (authors)
  const actions = document.querySelector('[data-set-actions]');
  if (SG.can('approve-criteria')) {
    actions.innerHTML = `<button type="button" class="btn btn-secondary" data-return>Return for changes</button><button type="button" class="btn btn-primary" data-approve>${icon('stamp')}Approve v0.1</button>`;
    actions.querySelector('[data-approve]').addEventListener('click', () => SG.toast('Approval needs EX-OF-3, EX-OF-4 and EX-OF-5 to have values first.', { tone: 'alert' }));
    actions.querySelector('[data-return]').addEventListener('click', () => SG.toast('Returned to the authors with your comments (prototype).'));
  } else if (SG.can('edit-criteria')) {
    actions.innerHTML = `<button type="button" class="btn btn-secondary" data-edit>${icon('sliders')}Propose a new version</button>`;
    actions.querySelector('[data-edit]').addEventListener('click', () => SG.toast('A new version would start as a draft, then go to the engineering approver.'));
  } else {
    actions.innerHTML = `<p class="max-w-[16rem] text-sm text-ice/55">Approved by ${SG.whoCan('approve-criteria')}.</p>`;
  }

  // Method
  document.querySelector('[data-method]').innerHTML = D.method.map((m, i) => `
    <li class="panel flex items-start gap-3 p-3.5">
      <span class="grid size-6 shrink-0 place-items-center rounded-full bg-ice/[0.07] font-mono text-xs">${i + 1}</span>
      <span class="min-w-0"><span class="block text-sm font-medium">${esc(m.name)}</span><span class="mt-0.5 flex items-center gap-1.5 text-xs text-ice/60">${stateMark(m.state)}${esc(m.note)}</span></span>
    </li>`).join('');

  // Exclusions
  document.querySelector('[data-exclusions]').innerHTML = D.exclusions.map((x) => `
    <tr>
      <td class="font-mono text-sm whitespace-nowrap">${x.id}</td>
      <td class="min-w-[20rem]"><span class="font-medium">${esc(x.name)}</span><span class="mt-0.5 block text-xs text-ice/55">${esc(x.detail)}</span></td>
      <td class="min-w-[14rem]">${statusPill(x.status)}${x.statusText ? `<span class="mt-1 block text-xs text-ice/55">${esc(x.statusText)}</span>` : ''}</td>
    </tr>`).join('');

  // Suitability limits
  document.querySelector('[data-criteria]').innerHTML = D.criteria.map((c) => `
    <tr>
      <td class="min-w-[16rem]"><span class="font-mono text-xs text-ice/55">${c.id}</span><span class="block font-medium">${esc(c.name)}</span><span class="block text-xs text-ice/55">${esc(c.stat)}</span></td>
      <td class="text-sm">${esc(c.pass)}</td><td class="text-sm">${esc(c.caution)}</td><td class="text-sm">${esc(c.fail)}</td>
      <td class="text-sm whitespace-nowrap text-ice/70">${esc(c.owner)}</td>
    </tr>`).join('');
  document.querySelector('[data-bands]').innerHTML = D.suitabilityBands.map((b, i) => `<li class="flex items-center gap-2.5"><span class="grid size-5 place-items-center rounded bg-ice/[0.07] font-mono text-[11px]">${i + 1}</span>${b}</li>`).join('');

  // Risk matrix
  const TONE = { low: 'pill-risk-low', medium: 'pill-risk-medium', high: 'pill-risk-high', 'very-high': 'pill-risk-critical' };
  const NAME = { low: 'Low', medium: 'Medium', high: 'High', 'very-high': 'Very high' };
  const m = D.matrix;
  document.querySelector('[data-matrix]').innerHTML = `
    <caption class="sr-only">Demonstration risk matrix: likelihood by consequence</caption>
    <thead><tr><th scope="col" class="p-2 text-left text-xs font-medium text-ice/55">Likelihood ↓ · Consequence →</th>${m.consequence.map((c, i) => `<th scope="col" class="p-2 text-xs font-medium text-ice/70"><span class="font-mono">C${i + 1}</span><span class="block font-normal text-ice/55">${c}</span></th>`).join('')}</tr></thead>
    <tbody>${m.cells.map((row, r) => `<tr><th scope="row" class="p-2 text-left text-xs font-medium text-ice/70"><span class="font-mono">L${5 - r}</span><span class="block font-normal text-ice/55">${m.likelihood[r]}</span></th>${row.map((cell) => `<td class="rounded-lg border p-3 text-sm font-medium ${TONE[cell]}">${NAME[cell]}</td>`).join('')}</tr>`).join('')}</tbody>`;

  // Confidence
  document.querySelector('[data-grades]').innerHTML = D.evidenceGrades.map((g) => `<li class="flex gap-3"><span class="grid size-6 shrink-0 place-items-center rounded-md bg-ice/[0.07] font-mono text-xs font-semibold">${g.grade}</span><span class="text-ice/75">${esc(g.text)}</span></li>`).join('');
  const c = D.evidenceCounts;
  document.querySelector('[data-verify-counts]').innerHTML = [['unverified', c.unverified], ['review', c.review], ['verified', c.verified], ['rejected', c.rejected], ['insufficient', c.insufficient]]
    .map(([k, n]) => `<li class="flex items-center justify-between gap-3">${statusPill(k)}<span class="font-mono">${n}</span></li>`).join('');

  // The six measures
  const MEASURES = [
    ['Hazard', 'What is on the seabed and how severe it is.', 'From the hazard layers'],
    ['Likelihood', 'How likely the hazard is to affect the location.', 'Needs the risk method'],
    ['Consequence', 'How bad it would be if it did.', 'Needs the risk method'],
    ['Risk', 'Likelihood × consequence, from an approved matrix.', 'Not classified until a matrix is approved'],
    ['Suitability', 'How well the location meets the limits. The worst criterion decides.', 'Relative, not a probability'],
    ['Confidence', 'How much the result can be trusted: the weakest evidence grade it depends on.', 'From the evidence grades'],
  ];
  document.querySelector('[data-measures]').innerHTML = MEASURES.map(([t, d, n]) => `<div class="panel p-4"><dt class="font-semibold">${t}</dt><dd class="mt-1 text-sm text-ice/70">${d}</dd><dd class="mt-2 text-xs text-ice/50">${n}</dd></div>`).join('');

  SG.initTabs(document.querySelector('[data-tabs]'));
})();
