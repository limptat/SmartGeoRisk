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
    actions.innerHTML = `<button type="button" class="btn btn-secondary" data-return>${icon('undo')}Return for changes</button><button type="button" class="btn btn-primary" data-approve>${icon('stamp')}Approve v0.1</button>`;
    actions.querySelector('[data-approve]').addEventListener('click', () => SG.toast('Approval needs EX-OF-3, EX-OF-4 and EX-OF-5 to have values first.', { tone: 'alert' }));
    actions.querySelector('[data-return]').addEventListener('click', () => SG.toast('Returned to the authors with your comments (prototype).'));
  } else if (SG.can('edit-criteria')) {
    actions.innerHTML = `<button type="button" class="btn btn-primary" data-edit>${icon('filePlus')}Propose a new version</button>`;
    actions.querySelector('[data-edit]').addEventListener('click', () => SG.toast('A new version would start as a draft, then go to the engineering approver.'));
  } else {
    actions.innerHTML = `<p class="max-w-[16rem] text-sm text-ice/55">Approved by ${SG.whoCan('approve-criteria')}.</p>`;
  }

  // Method
  // Two groups: what stands now, and what only runs with the screening. The note takes the state's tone, so what
  // blocks or needs attention is what the eye finds first; the checks still to come are quieter.
  const NOTE_TONE = { blocked: 'text-alert', attention: 'text-warn', done: 'text-ice/60', todo: 'text-ice/45' };
  const methodGroup = (title, list, start, later) => `
    <div class="min-w-0 ${later ? 'border-t border-ice/[0.07] bg-ice/[0.02] xl:border-t-0 xl:border-l light:border-ice/10 light:bg-ice/[0.025]' : ''}">
      <p class="px-5 pt-4 text-xs font-medium text-ice/55">${title}</p>
      <ol class="grid grid-cols-2 ${later ? 'md:grid-cols-3' : 'md:grid-cols-5'}">
        ${list.map((m, k) => `
          <li class="relative px-5 pt-3 pb-5">
            ${k < list.length - 1 ? `<span class="absolute top-[1.375rem] right-[-0.75rem] left-[3.25rem] border-t ${later ? 'border-dashed border-ice/15' : 'border-ice/15'} max-md:hidden" aria-hidden="true"></span>` : ''}
            ${stateMark(m.state, 'step-mark relative')}
            <p class="mt-3 font-mono text-[11px] text-ice/45">Check ${start + k}</p>
            <p class="mt-0.5 text-sm leading-snug font-semibold ${later ? 'text-ice/70' : ''}">${esc(m.name)}</p>
            <p class="mt-1 text-xs leading-snug ${NOTE_TONE[m.state]}">${esc(m.note)}</p>
          </li>`).join('')}
      </ol>
    </div>`;
  const now = D.method.filter((m) => m.state !== 'todo'), later = D.method.filter((m) => m.state === 'todo');
  document.querySelector('[data-method]').innerHTML = methodGroup('Checked now', now, 1, false) + methodGroup('When the screening runs', later, now.length + 1, true);
  const nBlocked = D.method.filter((m) => m.state === 'blocked').length, nAttention = D.method.filter((m) => m.state === 'attention').length;
  document.querySelector('[data-method-summary]').innerHTML = [
    nBlocked ? `<span class="inline-flex items-center gap-1.5 text-alert">${stateMark('blocked', '', { tip: false })}${nBlocked} blocked</span>` : '',
    nAttention ? `<span class="inline-flex items-center gap-1.5 text-warn">${stateMark('attention', '', { tip: false })}${nAttention} need attention</span>` : '',
  ].filter(Boolean).join('');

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
      <td class="text-sm whitespace-nowrap text-ice/70">${SG.names(c.owner)}</td>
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

  // The six measures. Each card: the name with an icon for what it measures at the top right (18px, a thin stroke,
  // quiet grey, like the summary cards' .stat-icon), one line on what it is, then a footer under a hairline that says
  // where its value comes from. A measure that can't be shown yet says why in warn, with a lock, so the eye finds it.
  // kind: 'source' (where the value comes from), 'caveat' (how to read it) or 'waiting' (not available yet).
  const svg = (body, cls) => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  const MEASURE_ICON = {   // Lucide: triangle-alert, gauge, zap, grid-3x3, sliders-horizontal, shield-check
    hazard: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    likelihood: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    consequence: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    risk: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>',
    suitability: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    confidence: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  };
  const NOTE = {
    source: { icon: 'database', cls: 'text-ice/55' },
    caveat: { icon: 'info', cls: 'text-ice/55' },
    waiting: { icon: 'lock', cls: 'text-warn' },
  };
  const MEASURES = [
    ['hazard', 'Hazard', 'What is on the seabed and how severe it is.', 'From the hazard layers', 'source'],
    ['likelihood', 'Likelihood', 'How likely the hazard is to affect the location.', 'Needs the risk method', 'waiting'],
    ['consequence', 'Consequence', 'How bad it would be if it did.', 'Needs the risk method', 'waiting'],
    ['risk', 'Risk', 'Likelihood × consequence, from an approved matrix.', 'Not classified until a matrix is approved', 'waiting'],
    ['suitability', 'Suitability', 'How well the location meets the limits. The worst criterion decides.', 'Relative, not a probability', 'caveat'],
    ['confidence', 'Confidence', 'How much the result can be trusted: the weakest evidence grade it depends on.', 'From the evidence grades', 'source'],
  ];
  document.querySelector('[data-measures]').innerHTML = MEASURES.map(([id, t, d, n, kind]) => `
    <div class="panel flex min-w-0 flex-col p-5">
      <dt class="flex items-start justify-between gap-3 text-[15px] leading-snug font-semibold">${t}${svg(MEASURE_ICON[id], 'size-[18px] shrink-0 text-ice/45 [stroke-width:1.75]')}</dt>
      <dd class="mt-1.5 flex-1 text-sm leading-relaxed text-ice/70">${d}</dd>
      <dd class="mt-4 flex items-start gap-2 border-t border-ice/[0.07] pt-3 text-xs leading-snug ${NOTE[kind].cls} light:border-ice/10">${icon(NOTE[kind].icon, 'mt-px size-3.5')}<span>${n}</span></dd>
    </div>`).join('');

  SG.initTabs(document.querySelector('[data-tabs]'));
})();
