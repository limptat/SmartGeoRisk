/* ──────────────────────────────────────────────────────────────────────────
   Administration (prototype)
   Angular: AdministrationPage with <app-people> (role change with re-authentication), <app-study-access>,
   <app-studies-projects> and <app-audit-log>. System administrators only.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const D = SG.DATA;
  const { icon, roleTile, esc, statusPill, fmtShort, plural, redraw, inSentence, ROLES } = SG;
  const { user, ready } = SG.initShell({ page: 'admin', title: 'Administration' });
  if (!ready) return;

  const people = D.people.map((p) => ({ ...p, demo: true }));
  const projects = D.projects.map((p) => ({ ...p }));
  const studies = SG.study.all().map((s) => ({ ...s }));
  const assignments = [];
  const events = [...D.history];
  // Every change made here is an event in the audit log
  const log = (what, detail) => events.unshift({ when: SG.nowStamp(), who: user.name, role: ROLES[user.role].label, what, detail });
  const eventCount = () => D.audit.events + (events.length - D.history.length);
  const SEES = { home: null, studies: 'Studies', marine: 'Marine', admin: 'Administration' };

  function summary() {
    const unlinked = studies.filter((s) => !s.project).length;
    const own = studies.filter((s) => !s.parent);
    const staffed = own.filter((s) => assignments.some((a) => a.study === s.id)).length;
    document.querySelector('[data-summary]').innerHTML = SG.statStrip([
      { label: 'People with a role', icon: 'users', value: people.length, of: people.length, note: 'one role each' },
      { label: 'Studies with people assigned', icon: 'clipboard', value: staffed, of: own.length, note: assignments.length ? plural(assignments.length, 'assignment') : 'none assigned yet', tone: staffed < own.length ? 'warn' : '' },
      { label: 'Studies in a project', icon: 'folder', value: studies.length - unlinked, of: studies.length, note: unlinked ? `${unlinked} without one` : 'all linked', tone: unlinked ? 'warn' : '' },
      { label: 'Audit events', icon: 'shield', value: eventCount(), note: 'hash chain intact' },
    ]);
  }

  function renderPeople() {
    redraw(document.querySelector('[data-people]'), people.map((p, i) => {
      const r = ROLES[p.role];
      return `<tr>
        <td class="whitespace-nowrap"><span class="person font-medium">${esc(p.name)}</span><span class="block font-mono text-xs text-ice/55">${esc(p.id)}</span></td>
        <td class="whitespace-nowrap"><span class="inline-flex items-center gap-2 text-sm">${roleTile(r.icon, 'xs')}${r.label}</span></td>
        <td class="text-sm text-ice/70">${r.nav.map((n) => SEES[n]).filter(Boolean).join(', ')}</td>
        <td>${p.demo ? statusPill('active', { label: 'Active · demo' }) : statusPill('pending', { label: 'Invited', tip: 'Signs in with a temporary password first' })}</td>
        <td class="w-px text-right">${SG.iconButton('pencil', `Change the role of ${p.name}`, { tip: 'Change role', kind: 'ghost', attrs: `data-change="${i}"` })}</td>
      </tr>`;
    }).join(''));
  }

  const roleOptions = (sel) => Object.entries(ROLES).map(([k, r]) => `<option value="${k}" ${k === sel ? 'selected' : ''}>${r.label}</option>`).join('');
  const dlg = document.querySelector('[data-role-dialog]'), form = document.querySelector('[data-role-form]');
  let editing = null;
  const invalid = (name, on) => form.elements[name].setAttribute('aria-invalid', String(on));
  ['name', 'user', 'confirm'].forEach((name) => form.elements[name].addEventListener('input', () => invalid(name, false)));
  function openRole(i) {
    editing = i;
    form.reset();
    ['name', 'user', 'confirm'].forEach((name) => invalid(name, false));
    const isNew = i === null;
    dlg.querySelectorAll('[data-new-only]').forEach((n) => { n.hidden = !isNew; });
    dlg.querySelector('[data-role-title]').textContent = isNew ? 'Add a person' : `Change the role of ${people[i].name}`;
    dlg.querySelector('[data-role-text]').textContent = isNew ? 'They sign in with a temporary password and replace it the first time.' : 'Their study assignments end if the new role doesn\'t cover them.';
    dlg.querySelector('[data-role-select]').innerHTML = roleOptions(isNew ? 'gis-analyst' : people[i].role);
    dlg.querySelector('[data-role-ok]').textContent = isNew ? 'Add person' : 'Save role';
    dlg.showModal();
  }
  document.querySelector('[data-people]').addEventListener('click', (e) => { const b = e.target.closest('[data-change]'); if (b) openRole(+b.dataset.change); });
  document.querySelector('[data-add-person]').addEventListener('click', () => openRole(null));
  form.addEventListener('submit', (e) => {
    const refuse = (name, why) => { e.preventDefault(); invalid(name, true); form.elements[name].focus(); SG.toast(why, { tone: 'alert' }); };
    const name = form.elements.name.value.trim(), id = form.elements.user.value.trim();
    if (editing === null) {
      if (!name) return refuse('name', 'Enter the person\'s name.');
      if (!id) return refuse('user', 'Enter a username.');
      if (people.some((p) => p.id === id)) return refuse('user', `${id} is already in use.`);
    }
    if (form.elements.confirm.value.trim() !== user.id) return refuse('confirm', `Type your username (${user.id}) to confirm.`);
    const role = form.elements.role.value;
    if (editing === null) {
      people.push({ id, name, role, demo: false });
      log('Added a person', `${name} as ${inSentence(ROLES[role].label)}`);
      SG.toast(`${name} added. They'll replace the temporary password at first sign-in.`, { tone: 'success' });
    } else {
      const p = people[editing];
      if (role === p.role) { SG.toast(`${p.name} already has that role. Nothing changed.`); return; }
      log('Changed a role', `${p.name}: ${inSentence(ROLES[p.role].label)} → ${inSentence(ROLES[role].label)}`);
      p.role = role;
      // A study assignment goes with the role: the ones the new role doesn't cover end here
      const ended = assignments.filter((a) => a.id === p.id && a.role !== STUDY_ROLE[role]);
      ended.forEach((a) => { assignments.splice(assignments.indexOf(a), 1); log('Removed a study role', `${a.name} from ${a.study}, because the role changed`); });
      SG.toast(`${p.name} is now ${inSentence(ROLES[role].label)}${ended.length ? `, and is no longer on ${ended.map((a) => a.study).join(' and ')}` : ''}`, { tone: 'success' });
    }
    renderPeople(); renderAssignForm(); renderAssignments(); renderAudit(); summary();
  });

  // Study access
  const STUDY_ROLE = { 'geohazards-specialist': 'Geohazards reviewer', 'geotechnical-engineer': 'Geotechnical reviewer', 'hse-reviewer': 'HSE reviewer', marine: 'Marine reviewer', 'mooring-engineer': 'Mooring engineer', 'engineering-approver': 'Engineering approver', 'gis-analyst': 'Analyst', 'operations-manager': 'Decision maker', 'rig-move-coordinator': 'Rig move coordinator' };
  function renderAssignForm() {
    document.querySelector('[data-as-study]').innerHTML = studies.filter((s) => !s.parent).map((s) => `<option value="${s.id}">${s.id} · ${esc(s.name)}</option>`).join('');
    document.querySelector('[data-as-person]').innerHTML = people.filter((p) => STUDY_ROLE[p.role]).map((p) => `<option value="${p.id}">${esc(p.name)} · ${STUDY_ROLE[p.role]}</option>`).join('');
  }
  function renderAssignments() {
    redraw(document.querySelector('[data-assignments]'), assignments.length ? assignments.map((a, i) => `
      <tr><td class="font-mono text-sm">${a.study}</td><td>${SG.person(a.name)}</td><td class="text-sm">${a.role}</td><td class="text-sm text-ice/60">Just now</td>
      <td class="w-px text-right">${SG.iconButton('userMinus', `Remove ${a.name} from ${a.study}`, { tip: 'Remove from study', kind: 'ghost', attrs: `data-unassign="${i}"` })}</td></tr>`).join('')
      : '<tr><td colspan="5" class="py-8 text-center text-sm text-ice/55">No one is assigned to a study yet.</td></tr>');
  }
  document.querySelector('[data-assign-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const p = people.find((x) => x.id === e.target.person.value);
    if (assignments.some((a) => a.study === e.target.study.value && a.id === p.id)) { SG.toast(`${p.name} is already on ${e.target.study.value}.`); return; }
    assignments.push({ study: e.target.study.value, id: p.id, name: p.name, role: STUDY_ROLE[p.role] });
    log('Assigned a study role', `${p.name} on ${e.target.study.value} as ${inSentence(STUDY_ROLE[p.role])}`);
    renderAssignments(); renderAudit(); summary();
    SG.toast(`${p.name} assigned to ${e.target.study.value}`, { tone: 'success' });
  });
  document.querySelector('[data-assignments]').addEventListener('click', (e) => { const b = e.target.closest('[data-unassign]'); if (!b) return;
    const [a] = assignments.splice(+b.dataset.unassign, 1);
    log('Removed a study role', `${a.name} from ${a.study}`);
    renderAssignments(); renderAudit(); summary();
    SG.toast(`${a.name} removed from ${a.study}`);
  });

  // Studies and projects
  function renderProjects() {
    document.querySelector('[data-projects]').innerHTML = projects.map((p) => `<li class="flex items-center justify-between gap-3 px-5 py-3"><span><span class="font-medium">${esc(p.name)}</span><span class="block font-mono text-xs text-ice/55">${p.id}</span></span><span class="text-sm text-ice/60">${plural(studies.filter((s) => s.project === p.id).length, 'study', 'studies')}</span></li>`).join('');
    redraw(document.querySelector('[data-studies]'), studies.map((s, i) => `
      <tr><td><span class="font-mono text-xs text-ice/55">${s.id}</span><span class="block font-medium">${esc(s.name)}</span></td>
      <td class="whitespace-nowrap">${SG.stagePill(s)}</td><td class="text-sm whitespace-nowrap">${SG.person(s.owner)}</td>
      <td><label class="sr-only" for="pj-${i}">Project for ${s.id}</label><select id="pj-${i}" class="field h-9 w-auto min-w-[10rem]" data-link="${i}"><option value="">None</option>${projects.map((p) => `<option value="${p.id}" ${s.project === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}</select></td></tr>`).join(''));
  }
  document.querySelector('[data-studies]').addEventListener('change', (e) => {
    const s = studies[+e.target.dataset.link]; s.project = e.target.value || null;
    const to = projects.find((p) => p.id === s.project)?.name;
    log(to ? 'Linked a study to a project' : 'Unlinked a study', to ? `${s.id} to ${to}` : `${s.id} has no project`);
    renderProjects(); renderAudit(); summary();
    SG.toast(to ? `${s.id} linked to ${to}` : `${s.id} unlinked`);
  });
  document.querySelector('[data-project-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = e.target.name.value.trim(); if (!name) { e.target.name.focus(); return; }
    if (projects.some((p) => p.name.toLowerCase() === name.toLowerCase())) { e.target.name.focus(); SG.toast(`There is already a project called ${name}.`, { tone: 'alert' }); return; }
    projects.push({ id: `PRJ-${String(projects.length + 1).padStart(4, '0')}`, name });
    log('Created a project', name);
    e.target.reset(); renderProjects(); renderAudit(); summary();
    SG.toast(`Project ${name} created`, { tone: 'success' });
  });

  // Audit
  function renderAudit() {
    document.querySelector('[data-integrity]').innerHTML = `${icon('shield', 'mt-0.5 size-5 text-ok')}<p class="text-ice/80"><strong class="font-semibold text-ice">The hash chain is intact.</strong> ${eventCount()} events, none changed or removed. Nobody can edit or delete an event, administrators included.</p>`;
    document.querySelector('[data-audit]').innerHTML = events.map((e) => `
      <tr><td class="text-sm whitespace-nowrap text-ice/70">${fmtShort(e.when)}</td><td class="text-sm whitespace-nowrap">${SG.person(e.who)}<span class="block text-xs text-ice/50">${esc(e.role)}</span></td>
      <td class="min-w-[16rem] text-sm"><span class="${e.tone === 'alert' ? 'text-alert' : ''}">${esc(e.what)}</span><span class="block text-xs text-ice/55">${SG.names(e.detail, { also: people.map((p) => p.name) })}</span></td></tr>`).join('');
  }
  document.querySelector('[data-export]').addEventListener('click', () => SG.toast('Audit extract exported (prototype, no file).'));

  SG.initTabs(document.querySelector('[data-tabs]'));
  summary(); renderPeople(); renderAssignForm(); renderAssignments(); renderProjects(); renderAudit();
})();
