/* ──────────────────────────────────────────────────────────────────────────
   Step 6 · Review (prototype)
   Angular: ReviewPage with <app-lifecycle>, <app-approval-blockers>, <app-discipline-reviews> (review form),
   <app-approval-package> (approver only, re-authentication), <app-decision> (manager), <app-external-references>, <app-study-history>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, statusPill, fmtShort, stateMark } = SG;
  const { user, study, ready } = SG.initShell({ page: 'review', context: 'study', step: 'review' });
  if (!ready) return;

  // Lifecycle
  document.querySelector('[data-lifecycle]').innerHTML = D.lifecycle.map((s, i) => {
    const now = i === study.stage, done = i < study.stage, ext = i >= 6;
    return `<li class="relative flex min-w-[8.5rem] flex-1 flex-col items-start pr-4">
      ${i < D.lifecycle.length - 1 ? '<span class="absolute top-[15px] right-0 left-8 h-px bg-ice/12"></span>' : ''}
      <span class="relative grid size-8 place-items-center rounded-full border font-mono text-xs ${now ? 'border-electric bg-electric text-abyss light:border-sea light:bg-sea light:text-white' : done ? 'border-ok/50 bg-ok/15 text-ok' : ext ? 'border-dashed border-ice/25 text-ice/50' : 'border-ice/20 bg-trench text-ice/70'}">${s.code}</span>
      <span class="mt-2.5 text-sm font-medium ${now ? 'text-ice' : 'text-ice/80'}">${s.name}</span>
      <span class="mt-0.5 text-xs text-ice/50">${s.who}</span>
      ${now ? '<span class="pill pill-sm pill-info mt-2">Now</span>' : ''}
    </li>`;
  }).join('');

  // Blockers
  document.querySelector('[data-blockers]').innerHTML = D.readiness.map((r) => `
    <li class="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center">
      <div class="min-w-0 flex-1"><p class="font-medium">${esc(r.name)}</p><p class="text-sm text-ice/60">${esc(r.detail)}</p></div>
      <div class="flex shrink-0 items-center gap-3">${statusPill(r.status)}${r.link ? `<a href="${r.link}" class="link text-sm">Fix</a>` : '<span class="w-6"></span>'}</div>
    </li>`).join('');

  // Discipline reviews
  const mine = D.disciplines.find((d) => D.people.find((p) => p.name === d.reviewer)?.role === user.role);
  document.querySelector('[data-review-action]').innerHTML = mine
    ? `<button type="button" class="btn btn-secondary btn-sm" disabled title="Opens at S3">${icon('clipboard', 'size-3.5')}Record my review</button>`
    : '';
  document.querySelector('[data-disciplines]').innerHTML = D.disciplines.map((d) => `
    <tr>
      <td class="font-medium">${esc(d.name)}${mine === d ? ' <span class="pill pill-sm pill-info ml-1">You</span>' : ''}</td>
      <td class="text-sm">${SG.person(d.reviewer)}</td>
      <td>${statusPill(d.status)}</td>
      <td class="min-w-[14rem] text-sm text-ice/55">Opens when the study reaches specialist review (S3)</td>
    </tr>`).join('');

  // Approval package
  const canSubmit = SG.can('submit-review'), canApprove = SG.can('approve-package');
  document.querySelector('[data-package]').innerHTML = `
    <div class="panel-head"><h2 id="pkg-title" class="panel-title">Approval package</h2>${SG.stagePill(study)}</div>
    <div class="p-5">
      <ul class="space-y-3 text-sm">
        <li class="flex gap-2.5">${stateMark('blocked', 'mt-0.5')}<span>Illustrative results can't enter approval. The study needs a governed screening (S2) first.</span></li>
        <li class="flex gap-2.5">${stateMark('blocked', 'mt-0.5')}<span>Mandatory data is missing.</span></li>
        <li class="flex gap-2.5">${stateMark('todo', 'mt-0.5')}<span>No discipline reviews yet.</span></li>
      </ul>
      <div class="mt-5 grid gap-2">
        ${canSubmit ? `<button type="button" class="btn btn-primary w-full" disabled>Submit for specialist review</button>${SG.note('Available after a governed screening (S2).')}` : ''}
        ${canApprove ? `<button type="button" class="btn btn-primary w-full" disabled>${icon('stamp')}Approve for engineering verification</button>${SG.note('Available when all four reviews accept (S4). You\'ll be asked to sign in again.')}` : ''}
        ${!canSubmit && !canApprove ? SG.note(`Submitted by the GIS analyst; approved only by ${SG.whoCan('approve-package')}.`) : ''}
        <button type="button" class="btn btn-secondary w-full" data-open-assistant data-ask="What's stopping approval?">${icon('sparkles', 'size-4 text-electric light:text-sea')}Explain what's missing</button>
      </div>
    </div>`;

  // Decision
  document.querySelector('[data-decision]').innerHTML = SG.can('select-option')
    ? `<div class="mt-4 rounded-xl border border-dashed border-ice/20 px-4 py-5 text-center text-sm text-ice/60">No options to choose from yet.</div>`
    : SG.note(`Decided by ${SG.whoCan('select-option')}.`, { cls: 'mt-3' });

  // History
  document.querySelector('[data-history]').innerHTML = D.history.map((e) => `
    <tr>
      <td class="text-sm whitespace-nowrap text-ice/70">${fmtShort(e.when)}</td>
      <td class="text-sm whitespace-nowrap">${SG.person(e.who)}<span class="block text-xs text-ice/50">${esc(e.role)}</span></td>
      <td class="min-w-[16rem] text-sm"><span class="${e.tone === 'alert' ? 'text-alert' : ''}">${esc(e.what)}</span><span class="block text-xs text-ice/55">${SG.names(e.detail)}</span></td>
    </tr>`).join('');
})();
