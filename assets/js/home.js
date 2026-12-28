/* ──────────────────────────────────────────────────────────────────────────
   Dashboard (prototype; the file stays home.html)
   Angular: DashboardPage with <app-my-tasks>, <app-active-study>, <app-studies-mini>, <app-recent-activity>.
   Tasks come from TaskService: they are worked out from what blocks each study, per role (here: TASKS below).
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, esc, stateMark, fmtShort, ROLES } = SG;
  const { user, study } = SG.initShell({ page: 'home', title: 'Dashboard' });
  const role = ROLES[user.role];

  // Tasks per role: state (blocked, attention, todo, done), what to do, why, and where.
  const TASKS = {
    'gis-analyst': [
      { state: 'blocked', title: 'Upload the 3 missing datasets', detail: 'Pipelines and cables, structures and wellheads, and geotechnical data. Every screening stays illustrative until they are in.', href: 'readiness.html#gate', action: 'Open Data' },
      { state: 'attention', title: 'Release or reject 2 uploads', detail: 'PKG-8B444DBE and PKG-A7A84490 have been in quarantine since 13 Dec 2026.', href: 'readiness.html#uploads', action: 'Review uploads' },
      { state: 'todo', title: 'Submit NS-0002 for specialist review', detail: 'Opens after a governed screening (S2).', href: 'review.html', action: 'See Review' },
    ],
    'geohazards-specialist': [
      { state: 'attention', title: 'Verify 11 evidence items that need a specialist', detail: 'Extracted from the geophysical report DOC-76B5E539. 87 more are waiting to be checked.', href: 'evidence.html', action: 'Open Evidence' },
      { state: 'attention', title: 'Check the 255 mapped hazard features', detail: 'None checked yet. Accept, amend or reject each hazard type.', href: 'hazards.html', action: 'Open Hazards' },
      { state: 'attention', title: 'Give values for 3 exclusion rules', detail: 'EX-OF-3, EX-OF-4 and EX-OF-5 need an approved distance or boundary.', href: 'criteria.html#exclusions', action: 'Open Criteria' },
      { state: 'todo', title: 'Record the geohazards review', detail: 'Opens when the study reaches specialist review (S3).', href: 'review.html', action: 'See Review' },
    ],
    'geotechnical-engineer': [
      { state: 'blocked', title: 'Ask for geotechnical data', detail: 'NS-0002 has no CPT or borehole data, and soil suitability (C-OF-2) depends on it.', href: 'readiness.html#gate', action: 'Open Data' },
      { state: 'attention', title: 'Check the soil criterion C-OF-2', detail: 'Its limits are a draft. You own this criterion.', href: 'criteria.html#criteria', action: 'Open Criteria' },
      { state: 'todo', title: 'Record the geotechnical review', detail: 'Opens when the study reaches specialist review (S3).', href: 'review.html', action: 'See Review' },
    ],
    'hse-reviewer': [
      { state: 'attention', title: 'Check safety zones, habitat and restricted areas', detail: 'Mandatory for a governed run, and only partly covered.', href: 'readiness.html#gate', action: 'Open Data' },
      { state: 'attention', title: 'Exclusion EX-OF-4 needs a boundary', detail: '500 m safety zones and restricted areas need an authority boundary.', href: 'criteria.html#exclusions', action: 'Open Criteria' },
      { state: 'todo', title: 'Record the HSE review', detail: 'Opens when the study reaches specialist review (S3).', href: 'review.html', action: 'See Review' },
    ],
    'engineering-approver': [
      { state: 'attention', title: 'Approve or return criteria set v0.1', detail: 'CS-OF-ANCHOR-SEMISUB-DEMO is a draft. Governed runs need an approved version.', href: 'criteria.html', action: 'Open Criteria' },
      { state: 'attention', title: 'Confirm exclusions EX-OF-1 and EX-OF-2', detail: 'Adopted for the pilot by client direction. They need the technical authority.', href: 'criteria.html#exclusions', action: 'Open Criteria' },
      { state: 'todo', title: 'No approval packages yet', detail: 'NS-0002 is in Draft (S0).', href: 'review.html', action: 'See Review' },
    ],
    'operations-manager': [
      { state: 'blocked', title: 'NS-0002 can\'t move past Draft', detail: '3 datasets are missing and no reviews are recorded.', href: 'review.html', action: 'See what blocks it' },
      { state: 'todo', title: 'No decisions due', detail: 'Options to choose from appear here once a study is approved for engineering verification (S5).', href: 'review.html#decision', action: 'See Review' },
      { state: 'done', title: 'Audit trail is intact', detail: '126 events, hash chain intact.', href: 'reports.html#audit', action: 'Open Reports' },
    ],
    'marine': [
      { state: 'blocked', title: 'Plan SCN-OF-002 has crossing lines', detail: 'MP-01 and MP-02 conflict. Ask the mooring engineer for a new version, or request an alternative position.', href: 'planner.html', action: 'Open the planner' },
      { state: 'attention', title: 'Record a practicality statement', detail: 'For SCN-OF-002 version 1: approach, anchor handling and weather.', href: 'handover.html#practicality', action: 'Open Handover' },
      { state: 'todo', title: 'No alternative requests open', detail: 'Ask for other anchor positions or line changes when you need them.', href: 'handover.html#alternatives', action: 'Open Handover' },
    ],
    'mooring-engineer': [
      { state: 'blocked', title: 'Fix the crossing lines in SCN-OF-002', detail: 'MP-01 and MP-02 conflict. Move the anchors, save a new version and run the screening.', href: 'planner.html', action: 'Open the planner' },
      { state: 'attention', title: 'Record a practicality statement', detail: 'Consulted input for SCN-OF-002 version 1.', href: 'handover.html#practicality', action: 'Open Handover' },
      { state: 'todo', title: 'No alternative requests to answer', detail: 'Requests from the marine captain appear here.', href: 'handover.html#alternatives', action: 'Open Handover' },
    ],
    'rig-move-coordinator': [
      { state: 'attention', title: 'Start the rig move record', detail: 'No mobilisation date, approval route or unit yet.', href: 'handover.html#rigmove', action: 'Open Handover' },
      { state: 'todo', title: 'Handover pack transmittal', detail: 'Available when the study reaches S5.', href: 'handover.html#transmittal', action: 'Open Handover' },
      { state: 'todo', title: 'No external references yet', detail: 'Engineering verification (S6) and operational approval (S7) are recorded here.', href: 'handover.html#references', action: 'Open Handover' },
    ],
    'system-admin': [
      { state: 'attention', title: 'Assign reviewers to NS-0002', detail: 'No study role assignments yet, so its discipline reviews can\'t start.', href: 'admin.html#assignments', action: 'Assign roles' },
      { state: 'attention', title: 'Link 3 studies to a project', detail: 'NS-0002, NS-0003 and USR-OFF-24ADE6 have no project.', href: 'admin.html#studies', action: 'Open studies' },
      { state: 'attention', title: 'Check 1 refused action', detail: 'Charlotte Hughes was refused an approval on 14 Dec 2026. Only the engineering approver can approve.', href: 'admin.html#audit', action: 'Open audit log' },
      { state: 'done', title: 'Audit log integrity', detail: '126 events, hash chain intact.', href: 'admin.html#audit', action: 'Open audit log' },
    ],
  };
  const MAIN = {
    'gis-analyst': [['readiness.html', 'database', 'Open Data', 'primary'], ['studies.html#new', 'plus', 'New study', 'secondary']],
    'geohazards-specialist': [['evidence.html', 'file', 'Verify evidence', 'primary'], ['hazards.html', 'layers', 'Check hazards', 'secondary']],
    'geotechnical-engineer': [['evidence.html', 'file', 'Verify evidence', 'primary'], ['criteria.html', 'sliders', 'Criteria', 'secondary']],
    'hse-reviewer': [['evidence.html', 'file', 'Verify evidence', 'primary'], ['review.html', 'shield', 'Review', 'secondary']],
    'engineering-approver': [['criteria.html', 'sliders', 'Review criteria', 'primary'], ['review.html', 'shield', 'Approvals', 'secondary']],
    'operations-manager': [['review.html', 'shield', 'Decisions and approvals', 'primary'], ['reports.html', 'report', 'Reports', 'secondary']],
    'marine': [['planner.html', 'anchor', 'Open the anchor planner', 'primary'], ['handover.html', 'handover', 'Handover', 'secondary']],
    'mooring-engineer': [['planner.html', 'anchor', 'Open the anchor planner', 'primary'], ['fleet.html', 'ship', 'Fleet library', 'secondary']],
    'rig-move-coordinator': [['handover.html', 'handover', 'Open Handover', 'primary'], ['planner.html', 'anchor', 'Anchor planner', 'secondary']],
    'system-admin': [['admin.html', 'users', 'Administration', 'primary']],
  };

  // Profile header: the person's name, their role and their last login (left out when there is none), then what the role does here
  document.querySelector('[data-role-avatar]').innerHTML = icon(role.icon, 'size-6 sm:size-7');
  const greeting = document.querySelector('[data-greeting]');
  greeting.innerHTML = `<span class="person">${esc(user.name)}</span>${user.demo ? ' <span class="text-[0.6em] font-medium whitespace-nowrap text-ice/55">(Demo)</span>' : ''}`;
  document.querySelector('[data-role-label]').textContent = role.label;
  const lastLogin = document.querySelector('[data-last-login]');
  if (user.lastLogin) lastLogin.textContent = `Last login ${SG.fmtDateTime(user.lastLogin)}`;
  else lastLogin.closest('[data-last-login-row]').remove();
  document.querySelector('[data-purpose]').textContent = role.purpose;
  document.querySelector('[data-main-actions]').innerHTML = (MAIN[user.role] || []).map(([href, ic, label, kind]) => `<a href="${href}" class="btn btn-${kind}">${icon(ic)}${label}</a>`).join('');

  // At a glance
  const tasks = TASKS[user.role] || [];
  const open = tasks.filter((t) => t.state !== 'done' && t.state !== 'todo').length;
  const marineRole = ['marine', 'mooring-engineer', 'rig-move-coordinator'].includes(user.role);
  // Each figure out of its total. A figure that needs you takes its tone: open tasks amber, blocking gaps red.
  const tasksCard = { label: 'Your tasks', icon: 'clipboard', value: open, of: tasks.length, note: open ? 'need you now' : 'nothing needs you now', tone: open ? 'warn' : '' };
  const governed = D.runs.filter((r) => r.mode === 'Governed').length;
  const screeningsCard = { label: 'Governed screenings', icon: 'target', value: governed, of: D.runs.length, note: `${D.runs.length - governed} ${D.runs.length - governed === 1 ? 'is' : 'are'} illustrative` };
  const studies = SG.study.all();
  const withData = studies.filter((s) => s.content).length;
  const missing = D.gate.filter((g) => g.status === 'missing').length;
  const linked = studies.filter((s) => s.project).length;
  const glance = user.role === 'system-admin'
    ? [{ label: 'People with a role', icon: 'users', value: D.people.length, of: D.people.length, note: 'one role each' },
       { label: 'Studies with reviewers', icon: 'clipboard', value: 0, of: studies.filter((s) => !s.parent).length, note: 'none assigned yet', tone: 'warn' },
       { label: 'Studies in a project', icon: 'layers', value: linked, of: studies.length, note: `${studies.length - linked} without one`, tone: linked < studies.length ? 'warn' : '' },
       { label: 'Audit events', icon: 'shield', value: D.audit.events, note: 'hash chain intact' }]
    : marineRole
      ? [tasksCard,
         { label: 'Lines in conflict', icon: 'anchor', value: 4, of: 16, unit: 'lines', note: 'SCN-OF-002: MP-01 and MP-02 cross', tone: 'alert' },
         { label: 'Practicality statements', icon: 'handover', value: 0, of: D.plans.length, unit: 'plans', note: 'none recorded yet', tone: 'warn' },
         screeningsCard]
      : [tasksCard,
         { label: 'Studies with data', icon: 'folder', value: withData, of: studies.length, note: `${studies.length - withData} have no data yet` },
         { label: 'Evidence gate, NS-0002', icon: 'database', value: missing, of: D.gate.length, unit: 'missing', note: 'blocking a governed run', tone: missing ? 'alert' : '' },
         screeningsCard];
  document.querySelector('[data-glance]').innerHTML = SG.statStrip(glance);

  // Tasks: each row is one link to where the task is done. The arrow carries the action's words as its tooltip.
  document.querySelector('[data-task-count]').textContent = tasks.length;
  const urgent = (t) => t.state === 'blocked' || t.state === 'attention';
  document.querySelector('[data-tasks]').innerHTML = tasks.map((t) => `
    <li><a href="${t.href}" data-study="NS-0002" class="group flex items-start gap-3 px-5 py-4 transition-colors outline-offset-[-2px] hover:bg-ice/[0.03] focus-visible:outline-2 focus-visible:outline-electric">
      ${stateMark(t.state, 'mt-1 size-5')}
      <span class="min-w-0 flex-1">
        <span class="block font-semibold ${urgent(t) ? '' : 'text-ice/80'}">${esc(t.title)}</span>
        <span class="mt-0.5 block text-sm leading-relaxed text-ice/60">${SG.names(t.detail)}</span>
        <span class="mt-1.5 block text-xs text-ice/45"><span class="font-mono">NS-0002</span> · ${SG.STATE_LABEL[t.state]}</span>
      </span>
      <span class="grid size-8 shrink-0 place-items-center self-center rounded-lg text-ice/60 transition-colors group-hover:bg-ice/[0.06] group-hover:text-ice"
            data-tip="${esc(t.action)}" data-tip-left aria-hidden="true">${icon('arrowRight', 'size-4')}</span>
      <span class="sr-only">. ${esc(t.action)}</span>
    </a></li>`).join('') || `<li class="empty"><span class="empty-icon">${icon('check', 'size-6')}</span><p class="mt-4 font-semibold">You're all caught up</p></li>`;

  // Active study
  const active = document.querySelector('[data-active-study]');
  if (user.role === 'system-admin') {
    active.innerHTML = `
      <div class="panel-head"><h2 id="active-title" class="panel-title">Access at a glance</h2><a href="admin.html" class="link text-sm">Administration</a></div>
      <ul class="divide-y divide-ice/[0.07] light:divide-ice/10">
        ${Object.entries(D.people.reduce((g, p) => { const r = ROLES[p.role]; (g[r.group] ||= []).push(p); return g; }, {})).map(([group, list]) => `
          <li class="flex items-center justify-between gap-4 px-5 py-3 text-sm"><span class="text-ice/70">${group}</span><span class="text-right">${list.map((p) => SG.person(p.name)).join(', ')}</span></li>`).join('')}
      </ul>`;
  } else if (study.content) {
    const progress = D.progress;
    const opens = SG.canOpen('studies.html');   // the steps are links only for the roles that work on studies
    const firstOpen = SG.STEPS.find((s) => ['blocked', 'attention'].includes(progress[s.id].state));
    // The page's primary action is in the greeting, so Continue here is secondary: one blue button per page.
    active.innerHTML = `
      <div class="panel-head">
        <div class="min-w-0">
          <h2 id="active-title" class="panel-title">Active study</h2>
          <p class="panel-sub truncate"><span class="font-mono">${esc(study.id)}</span> · ${esc(study.name)}</p>
        </div>
        <div class="flex flex-wrap gap-2">${SG.envPill(study)}${SG.stagePill(study)}</div>
      </div>
      <div class="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div class="relative h-64 border-b border-ice/[0.07] md:h-auto md:min-h-72 md:border-r md:border-b-0 light:border-ice/10" data-mini-map></div>
        <div class="p-5">
          <p class="text-sm font-medium text-ice/70">Where it stands</p>
          <ol class="mt-3 space-y-2.5">
            ${SG.STEPS.map((s, i) => `
              <li><${opens ? `a href="${s.href}"` : 'div'} class="group flex items-start gap-3 rounded-lg text-sm outline-offset-2 focus-visible:outline-2 focus-visible:outline-electric">
                ${stateMark(progress[s.id].state, 'mt-0.5')}
                <span class="min-w-0 flex-1"><span class="font-medium${opens ? ' group-hover:underline' : ''}">${i + 1}. ${s.title}</span><span class="block text-ice/55">${esc(progress[s.id].note)}</span></span>
              </${opens ? 'a' : 'div'}></li>`).join('')}
          </ol>
          ${marineRole ? `<a href="planner.html" class="btn btn-secondary btn-sm mt-5">${icon('anchor', 'size-3.5')}Open the anchor planner</a>`
            : `<a href="${firstOpen.href}" class="btn btn-secondary btn-sm mt-5">Continue: ${firstOpen.title}${icon('arrowRight', 'size-3.5')}</a>`}
        </div>
      </div>`;
    SG.map.study(active.querySelector('[data-mini-map]'), { interactive: false, watermark: false, layers: { contacts: false, gaps: true } });
  } else {
    active.remove();
  }

  // Studies
  document.querySelector('[data-studies]').innerHTML = studies.map((s) => `
    <li><button type="button" class="block w-full cursor-pointer px-5 py-3 text-left transition-colors outline-offset-[-2px] hover:bg-ice/[0.03] focus-visible:outline-2 focus-visible:outline-electric" data-pick-study="${esc(s.id)}">
      <span class="flex min-h-5 items-center gap-2"><span class="font-mono text-xs text-ice/55">${esc(s.id)}</span>${s.id === study.id ? '<span class="pill pill-info h-5 px-2 text-[11px]">Active</span>' : ''}</span>
      <span class="mt-0.5 block text-sm font-medium">${esc(s.name)}</span>
      <span class="mt-0.5 block text-xs text-ice/50">${s.env === 'onshore' ? 'Onshore' : 'Offshore'} · ${D.lifecycle[s.stage].code} ${D.lifecycle[s.stage].name}${s.content ? '' : ' · No data yet'}</span>
    </button></li>`).join('');
  const allStudies = document.querySelector('[data-all-studies]');
  if (user.role === 'system-admin') allStudies.href = 'admin.html#studies';
  else if (!SG.canOpen('studies.html')) allStudies.remove();

  // Recent activity
  document.querySelector('[data-activity]').innerHTML = D.history.slice(0, 6).map((e, i, all) => `
    <li class="relative flex gap-3 pb-4 last:pb-0">
      ${i < all.length - 1 ? '<span class="absolute top-4 bottom-0 left-[5px] w-px bg-ice/10"></span>' : ''}
      <span class="relative mt-1.5 size-[11px] shrink-0 rounded-full border-2 ${e.tone === 'alert' ? 'border-alert bg-alert' : 'border-ice/30 bg-trench'}"${e.tone === 'alert' ? ' role="img" aria-label="Refused" data-tip="Refused" data-tip-right' : ''}></span>
      <div class="min-w-0 text-sm">
        <p><span class="person font-medium">${esc(e.who)}</span> <span class="text-ice/70">${esc(e.what.charAt(0).toLowerCase() + e.what.slice(1))}</span></p>
        <p class="text-ice/55">${SG.names(e.detail)}</p>
        <p class="mt-0.5 text-xs text-ice/40">${fmtShort(e.when)}</p>
      </div>
    </li>`).join('');
})();
