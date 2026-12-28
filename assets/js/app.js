/* ──────────────────────────────────────────────────────────────────────────
   Smart GeoRisk shared runtime (prototype)

   Every workspace page loads theme.js (head), then data.js, app.js, assistant.js and its own script.

   Angular mapping
     session, currentUser   → SessionService (auth guard + current user)
     ROLES, can()           → the Role type, its labels and the permission matrix (BRD §22.2) → a PermissionService
     study                  → StudyContextService (the study every study page works on)
     initShell              → <app-header>, <app-context-bar> (study steps or marine tabs), <app-next-step>
     initMenu               → CDK Menu (cdkMenuTriggerFor + cdkMenu / cdkMenuItem)
     redraw                 → nothing to port: Angular's @for (track) keeps the focused element
     toast                  → ToastService + <app-toast-outlet>
     statusPill, stateMark  → <app-status-pill>, <app-state-mark>: the one status vocabulary of the platform
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const KEY = 'sgr.session';
  const STUDY_KEY = 'sgr.study';
  const READ_KEY = 'sgr.read';
  const D = () => window.SmartGeoRisk.DATA;

  /* ── Icons (Lucide paths, 24 × 24, stroke) ──────────────────────────── */
  const ICON = {
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>',
    layers: '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8M16 13H8M16 17H8"/>',
    sliders: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    report: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M8 18v-2M12 18v-4M16 18v-6"/>',
    anchor: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
    ship: '<path d="M12 10.189V14M12 2v3M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6"/><path d="M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76"/><path d="M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    handover: '<path d="m11 17 2 2a1 1 0 1 0 3-3"/><path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"/><path d="m21 3 1 11h-2M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3M3 4h8"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    settings: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>',
    sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4M22 5h-4"/>',
    bell: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M5 12h14M12 5l7 7-7 7"/>',
    arrowLeft: '<path d="m12 19-7-7 7-7M19 12H5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>',
    warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4M12 17h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5M12 3v12"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
    play: '<path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5Z"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    signout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    swap: '<path d="m16 3 4 4-4 4M20 7H4M8 21l-4-4 4-4M4 17h16"/>',
    mountain: '<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
    send: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
    eye: '<path d="M2.06 12.35a1 1 0 0 1 0-.7 10.75 10.75 0 0 1 19.88 0 1 1 0 0 1 0 .7 10.75 10.75 0 0 1-19.88 0"/><circle cx="12" cy="12" r="3"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    drill: '<path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1"/><path d="M14 4h4l4 2-4 2h-4M5 10v8"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    stamp: '<path d="M5 22h14"/><path d="M19.27 13.73A2.5 2.5 0 0 0 17.5 13h-11A2.5 2.5 0 0 0 4 15.5V17a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-1.5c0-.66-.26-1.3-.73-1.77Z"/><path d="M14 13V8.5C14 7 15 7 15 5a3 3 0 0 0-3-3c-1.69 0-3 1-3 3s1 2 1 3.5V13"/>',
    clipboard: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    map: '<path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4.553 2.277a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4.553-2.277a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15M9 3.236v15"/>',
    history: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5M12 7v5l4 2"/>',
    external: '<path d="M21 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h6"/><path d="m21 3-9 9M15 3h6v6"/>',
    pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
    userMinus: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 11h-6"/>',
    undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5 5.5 5.5 0 0 0 9.5 20H13"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    filePlus: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M9 15h6M12 12v6"/>',
  };
  const icon = (name, cls = 'size-4') => `<svg class="${cls} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[name] || ''}</svg>`;
  // A role's icon, white on a Sea Blue tile: the same blue as the Dashboard profile header and the account button,
  // everywhere a role is shown. sm (24 px) in the account menu's Switch role rows; xs (20 px) beside a role name
  // (the account menu's Role, the Administration people table).
  const ROLE_TILE = { sm: ['size-6', 'size-3.5'], xs: ['size-5', 'size-3'] };
  const roleTile = (name, size = 'sm') => `<span class="grid ${ROLE_TILE[size][0]} shrink-0 place-items-center rounded-md bg-sea text-white" aria-hidden="true">${icon(name, ROLE_TILE[size][1])}</span>`;

  /* ── Roles ───────────────────────────────────────────────────────────────
     The ten roles of the Smart GeoRisk role guides. The demo offers all ten, in the same groups, on the login page
     (Explore the demo) and in the account menu (Switch role). Both lists are drawn from ROLES, so they can't differ.
     nav: the header sections the role sees. focus: the study steps that matter most to the role (marked on its Dashboard). */
  const ROLES = {
    'gis-analyst': { label: 'GIS analyst', icon: 'layers', nav: ['home', 'studies', 'marine'], group: 'Data and studies',
      purpose: 'Prepares studies and data, processes reports, runs screening and submits results for review.' },
    'geohazards-specialist': { label: 'Geohazards specialist', icon: 'warn', nav: ['home', 'studies'], group: 'Specialists',
      purpose: 'Verifies geohazard evidence, checks hazards and AI detections, and records the geohazards review.' },
    'geotechnical-engineer': { label: 'Geotechnical engineer', icon: 'drill', nav: ['home', 'studies'], group: 'Specialists',
      purpose: 'Checks soil and geotechnical evidence, and records the geotechnical review.' },
    'hse-reviewer': { label: 'HSE reviewer', icon: 'leaf', nav: ['home', 'studies'], group: 'Specialists',
      purpose: 'Verifies environmental evidence, records the HSE review and co-approves exclusion waivers.' },
    'engineering-approver': { label: 'Engineering approver', icon: 'stamp', nav: ['home', 'studies'], group: 'Approval and decisions',
      purpose: 'Approves criteria sets and approval packages for engineering verification.' },
    'operations-manager': { label: 'Operations manager', icon: 'gauge', nav: ['home', 'studies'], group: 'Approval and decisions',
      purpose: 'Sees risk across studies and picks the preferred option once it is technically approved.' },
    'marine': { label: 'Marine captain / engineer', icon: 'ship', nav: ['home', 'marine', 'studies'], group: 'Marine operations',
      purpose: 'Checks anchor plans for practicality, records statements and asks for alternative positions.' },
    'mooring-engineer': { label: 'Mooring engineer', icon: 'anchor', nav: ['home', 'marine', 'studies'], group: 'Marine operations',
      purpose: 'Builds anchor patterns for a vessel or rig, saves plan versions and compares them.' },
    'rig-move-coordinator': { label: 'Rig move coordinator', icon: 'handover', nav: ['home', 'marine'], group: 'Marine operations',
      purpose: 'Keeps the rig move record, the handover pack and the external references up to date.' },
    'system-admin': { label: 'System administrator', icon: 'settings', nav: ['home', 'admin'], group: 'Administration',
      purpose: 'Manages people, roles and study access, and watches audit integrity. Never edits engineering content.' },
  };
  const ROLE_LABEL = Object.fromEntries(Object.entries(ROLES).map(([k, v]) => [k, v.label]));
  // The role lists' groups, in order: [['Data and studies', [['gis-analyst', {…}]]], ['Specialists', […]], …]
  const ROLE_GROUPS = Object.entries(Object.entries(ROLES).reduce((groups, [key, r]) => { (groups[r.group] ||= []).push([key, r]); return groups; }, {}));

  // What each role may do (from the permission matrix). The UI disables what a role can't do and says who can.
  const PERMISSIONS = {
    'release-data': ['gis-analyst'],
    'upload-data': ['gis-analyst', 'geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer', 'mooring-engineer'],
    'verify-evidence': ['geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer'],
    'verify-hazards': ['geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer'],
    'edit-criteria': ['gis-analyst', 'geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer', 'mooring-engineer'],
    'approve-criteria': ['engineering-approver'],
    'run-screening': ['gis-analyst', 'geohazards-specialist', 'geotechnical-engineer', 'mooring-engineer'],
    'what-if': ['gis-analyst', 'geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer', 'mooring-engineer', 'marine'],
    'submit-review': ['gis-analyst'],
    'record-review': ['geohazards-specialist', 'geotechnical-engineer', 'hse-reviewer', 'mooring-engineer'],
    'approve-package': ['engineering-approver'],
    'select-option': ['operations-manager'],
    'record-reference': ['geotechnical-engineer', 'hse-reviewer', 'mooring-engineer', 'rig-move-coordinator'],
    'edit-plan': ['gis-analyst', 'mooring-engineer'],
    'practicality': ['marine', 'mooring-engineer'],
    'request-alternative': ['marine'],
    'rig-move-record': ['rig-move-coordinator'],
    'issue-report': ['gis-analyst', 'mooring-engineer', 'engineering-approver'],
    'admin': ['system-admin'],
  };
  const WHO = {
    'release-data': 'a GIS analyst', 'verify-evidence': 'a geohazards specialist, geotechnical engineer or HSE reviewer',
    'verify-hazards': 'a geohazards specialist, geotechnical engineer or HSE reviewer', 'approve-criteria': 'the engineering approver', 'run-screening': 'a GIS analyst, geohazards specialist, geotechnical engineer or mooring engineer',
    'submit-review': 'the GIS analyst', 'record-review': 'the named discipline reviewer', 'approve-package': 'the engineering approver',
    'select-option': 'an operations manager', 'edit-plan': 'a mooring engineer or GIS analyst', 'practicality': 'the marine captain or mooring engineer',
    'request-alternative': 'the marine captain', 'rig-move-record': 'the rig move coordinator', 'admin': 'a system administrator',
    'upload-data': 'a GIS analyst, specialist or mooring engineer', 'edit-criteria': 'a GIS analyst, specialist or mooring engineer', 'issue-report': 'a GIS analyst or the engineering approver',
    'record-reference': 'the discipline owner', 'what-if': 'a specialist or analyst', 'verify': 'a specialist',
  };

  /* ── Session ─────────────────────────────────────────────────────────────
     Kept for this browser session (sessionStorage): who signed in, and whether it is the demo.
     { user: 'w.hafzan', demo: false }  or  { role: 'geohazards-specialist', demo: true } */
  const session = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } },
    set(value) { try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch {} },
    clear() { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(NEW_KEY); } catch {} },
  };

  // Pages opened directly (without the login page) use the GIS analyst demo role, so they can be reviewed.
  function currentUser() {
    const s = session.get();
    const role = s?.role && ROLES[s.role] ? s.role : 'gis-analyst';
    if (!s || s.demo) {
      const person = D()?.people.find((p) => p.role === role);
      return { name: person?.name || 'Demo user', id: person?.id || 'demo', role, demo: true, lastLogin: person?.lastLogin || null };
    }
    return { name: s.name || s.user, id: s.user, role, demo: false };
  }
  const can = (action, user = currentUser()) => (PERMISSIONS[action] || []).includes(user.role);
  const whoCan = (action) => WHO[action] || 'another role';

  /* ── Study context: the study every study page works on (remembered on this device) ── */
  // New studies last as long as the session: the demo says that nothing you change is kept. Signing out clears them.
  const NEW_KEY = 'sgr.newStudies';
  const added = () => { try { return JSON.parse(sessionStorage.getItem(NEW_KEY)) || []; } catch { return []; } };
  const study = {
    all() { return [...D().studies, ...added()]; },
    add(entry) { try { sessionStorage.setItem(NEW_KEY, JSON.stringify([...added(), entry])); } catch {} },
    get(id) { return study.all().find((s) => s.id === id); },
    current() {
      let id = null;
      try { id = localStorage.getItem(STUDY_KEY); } catch {}
      return study.get(id) || study.get('NS-0002');
    },
    set(id) { try { localStorage.setItem(STUDY_KEY, id); } catch {} },
  };

  /* ── Status vocabulary: one word, one tone and one shape per state, everywhere ── */
  // [word, tone, shape, tooltip]. The tooltip explains the states whose word alone doesn't say what follows from them.
  const STATUS = {
    valid: ['Valid', 'live', 'check'], partial: ['Partial', 'warn', 'half'], missing: ['Missing', 'alert', 'x', 'Needed, and not in the study yet'], unknown: ['Not checked', 'unknown', 'dash', 'No specialist has checked it yet'],
    released: ['Released', 'live', 'check'], quarantine: ['In quarantine', 'warn', 'clock', 'Checked, and waiting for a named person to release it'], rejected: ['Rejected', 'alert', 'x'],
    unverified: ['Unverified', 'idle', 'dash', 'Extracted by AI. No specialist has verified it'], review: ['Needs specialist', 'warn', 'clock', 'Flagged for a specialist to verify'], verified: ['Verified', 'live', 'check'], insufficient: ['Not enough evidence', 'unknown', 'dash', 'Too little evidence to verify either way'],
    eligible: ['Eligible', 'live', 'check'], excluded: ['Excluded', 'alert', 'x'], 'exclusion-unknown': ['Unknown', 'unknown', 'dash', 'Can\'t be checked with this data, so never a pass'],
    'not-started': ['Not started', 'idle', 'dash'], 'in-review': ['In review', 'info', 'clock'], accepted: ['Accepted', 'live', 'check'], conditions: ['Accepted with conditions', 'warn', 'check'],
    pending: ['To confirm', 'warn', 'clock', 'Adopted for the pilot. The technical authority confirms it'], 'needs-value': ['Needs a value', 'alert', 'x', 'No approved value or boundary yet'], cited: ['Cited', 'info', 'check', 'The value comes from a recognised source'],
    ready: ['Ready', 'live', 'check'], run: ['After a screening run', 'idle', 'lock'], s5: ['From S5', 'idle', 'lock'],
    illustrative: ['Illustrative', 'warn', 'warn', 'Watermarked. It can\'t be used to decide'], governed: ['Governed', 'live', 'check'], draft: ['Draft', 'warn', 'dash', 'Not approved yet'], approved: ['Approved', 'live', 'check'],
    conflict: ['Conflict', 'alert', 'x', 'Crosses another unit\'s mooring lines'], clear: ['Clear', 'live', 'check'], nodata: ['Not enough data', 'unknown', 'dash', 'Missing data is unknown, never clear'], 'no-survey': ['No survey data', 'unknown', 'dash', 'Outside survey coverage: unknown, never clear'],
    active: ['Active', 'live', 'check'],
  };
  const SHAPE = {
    check: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', dash: '<path d="M6 12h12"/>', half: '<path d="M12 3v18"/><circle cx="12" cy="12" r="9"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', warn: ICON.warn,
  };
  // tip: false for none, or a text in place of the state's own explanation
  function statusPill(key, { label, size = 'sm', tip } = {}) {
    const [text, tone, shape, explain] = STATUS[key] || [key, 'idle', 'dash'];
    const t = tip === false ? '' : tip || explain || '';
    return `<span class="pill ${size === 'sm' ? 'pill-sm' : ''} pill-${tone}"${t ? ` data-tip="${esc(t)}" data-tip-center` : ''}><svg class="size-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SHAPE[shape]}</svg>${esc(label || text)}</span>`;
  }
  // Step and task state: done, attention, blocked, todo
  const STATE_ICON = { done: SHAPE.check, attention: '<path d="M12 7v6M12 17h.01"/>', blocked: '<rect x="6" y="11" width="12" height="9" rx="1.5"/><path d="M9 11V8a3 3 0 0 1 6 0v3"/>', todo: '' };
  const STATE_LABEL = { done: 'Done', attention: 'Needs attention', blocked: 'Blocked', todo: 'Not started' };
  // The mark's word shows as a tooltip (as AIROV's "Unsaved" dot); tip: false where the word is already beside it.
  const stateMark = (state, cls = '', { tip = true } = {}) => `<span class="state-mark state-${state} ${cls}" aria-hidden="true"${tip && STATE_LABEL[state] ? ` data-tip="${STATE_LABEL[state]}" data-tip-center` : ''}><svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${STATE_ICON[state] || ''}</svg></span>`;

  /* ── Formatting ──────────────────────────────────────────────────────── */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = (iso) => new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
  const fmtDateTime = (iso) => {
    const d = new Date(iso);
    return `${new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(d)}, ${new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit' }).format(d)}`;
  };
  // Now, in the user's own time, written like the times in data.js (no zone): '2026-12-24T11:14:00'
  const nowStamp = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 19); };
  // Timestamps always carry the year: "14 Dec 2026, 16:36" (the same as fmtDateTime; kept for the pages that call it)
  const fmtShort = (iso) => fmtDateTime(iso);
  // A day in full: "Tuesday, 15 December 2026"
  const fmtDay = (date) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).formatToParts(date).map((x) => [x.type, x.value]));
    return `${p.weekday}, ${p.day} ${p.month} ${p.year}`;
  };
  const fmtNumber = (n) => new Intl.NumberFormat('en').format(n);
  // A label inside a sentence: "Mooring engineer" → "mooring engineer", but "GIS analyst" and "HSE reviewer" keep their capitals
  const inSentence = (label) => (/^[A-Z]{2}/.test(label) ? label : label.charAt(0).toLowerCase() + label.slice(1));
  const plural = (n, one, many = `${one}s`) => `${fmtNumber(n)} ${n === 1 ? one : many}`;

  /* ── Icon-only buttons ───────────────────────────────────────────────────
     For actions everyone recognises from the icon, repeated on rows: open, download, upload, edit, remove, undo, redo.
     The words are still there: the tooltip shows them on hover and keyboard focus, and they are the accessible name.
     Decisions (release, reject, verify, approve) and the page's main action keep their words.
     label: the accessible name, specific to the row ("Download Ranking table, CSV").  tip: the short tooltip ("Download CSV").
     side: 'left' (default, for row ends: the tip opens beside the button and stays inside the row), 'below' or 'up'. */
  // Just the icon at rest (ghost: no fill, no outline); hover and focus give it a soft background.
  function iconButton(name, label, { tip = label, href, kind = 'ghost', size = 'sm', side = 'left', attrs = '' } = {}) {
    const cls = `btn btn-${kind} btn-icon${size === 'sm' ? ' btn-sm' : ''}`;
    const a = `aria-label="${esc(label)}" data-tip="${esc(tip)}"${side === 'left' ? ' data-tip-left' : side === 'up' ? ' data-tip-up' : ''}${attrs ? ` ${attrs}` : ''}`;
    const ic = icon(name, size === 'sm' ? 'size-4' : 'size-[18px]');
    return href ? `<a href="${href}" class="${cls}" ${a}>${ic}</a>` : `<button type="button" class="${cls}" ${a}>${ic}</button>`;
  }

  /* ── Notes ───────────────────────────────────────────────────────────────
     One line of information that isn't an action: who does something when it isn't you ("Runs are started by …"),
     when something becomes available ("Available after a governed screening (S2)"), or a hint before you act.
     Always starts with "Note:", so it never reads as a stray caption.
     Written "Note: …" in the standard caption size and colour, everywhere. cls: margins or alignment. text may hold markup. */
  const note = (text, { cls = '' } = {}) =>
    `<p class="note${cls ? ` ${cls}` : ''}"><span class="note-label">Note:</span> ${text}</p>`;

  /* ── People's names ──────────────────────────────────────────────────────
     Every person's name is marked .person (ASH Signature Blue by day), on every page, wherever it is shown.
     person(name): a name on its own (a table cell, "by …", the account menu).
     names(text): escapes text and marks every known person's name in it (task text, audit details, notifications,
     the assistant's answers, toasts). Known: DATA.people, whoever is signed in, and any names passed in also. */
  const person = (name) => `<span class="person">${esc(name)}</span>`;
  function names(text, { also = [] } = {}) {
    const html = esc(text);
    const known = [...new Set([...(D()?.people || []).map((p) => p.name), currentUser().name, ...also])]
      .filter((n) => n && n.length > 2).map(esc).sort((a, b) => b.length - a.length);
    if (!known.length) return html;
    const re = new RegExp(`\\b(?:${known.map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'g');
    return html.replace(re, (m) => `<span class="person">${m}</span>`);
  }

  /* ── Redrawing a list without losing the keyboard's place ─────────────────
     redraw(box, html) replaces what is in the box. If the focus was in it, it goes back to the same control (matched by
     its id or data- attributes), or to the first one that can take it when that control is gone or can't be used now. */
  const keyOf = (el) => (el.id ? `#${CSS.escape(el.id)}`
    : [...el.attributes].filter((a) => /^data-(?!tip)/.test(a.name)).map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('') || el.tagName.toLowerCase());
  function refocus(box, key) {
    let next = null;
    try { next = box.querySelector(key); } catch {}
    if (!next || next.disabled) next = box.querySelector('button:not([disabled]), a[href], [tabindex="0"]');
    next?.focus({ preventScroll: true });
    return !!next;
  }
  function redraw(box, html) {
    const el = document.activeElement;
    const key = el && el !== box && box.contains(el) ? keyOf(el) : null;
    box.innerHTML = html;
    if (key) refocus(box, key);
  }
  // When a dialog closes, the browser puts the focus back on the button that opened it. If the list that button was in
  // has been drawn again (a release, a changed role), the button is gone: go to the same one in the new list, or the nearest.
  let opener = null;
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('button, a[href]');
    if (!el || el.closest('dialog')) return;
    const around = [];
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) around.push(p);
    opener = { el, key: keyOf(el), around };
  }, true);
  document.addEventListener('close', () => setTimeout(() => {
    const at = document.activeElement;   // Firefox leaves it on the button in the closed dialog for a moment
    if (!opener || opener.el.isConnected || (at && at !== document.body && at.getClientRects().length)) return;
    opener.around.some((box) => box.isConnected && refocus(box, opener.key));
  }), true);
  // Table rows you can select ([data-row], tabindex 0) answer to Enter and Space, like a click
  document.addEventListener('keydown', (e) => {
    if ((e.key !== 'Enter' && e.key !== ' ') || !e.target.matches?.('[data-row]')) return;
    e.preventDefault();
    e.target.click();
  });

  /* ── Summary cards, with context (.stat-strip) ─────────────────────────────
     items: { label, icon, value, of, unit, note, tone }
       value / of: the figure out of its total ("2 of 3"); unit: words after the total ("missing"); no 'of': no bar.
       tone: 'alert' or 'warn' when the figure is a problem: it colours the figure and its bar. Otherwise the bar is
       green, progress toward done. icon: an ICON name for what the figure counts, drawn at 1.3rem (20.8 px, 30% over the
       standard 16 px icon). note may hold markup. */
  const statStrip = (items) => items.map((s) => {
    const total = s.of !== undefined && s.of !== null;
    const pct = total && s.of > 0 ? Math.round((s.value / s.of) * 100) : 0;
    const bar = s.tone === 'alert' || s.tone === 'warn' ? s.tone : 'done';
    return `
    <div class="stat"${s.tone ? ` data-tone="${s.tone}"` : ''}>
      <dt>${s.label}${s.icon ? `<span class="stat-icon" aria-hidden="true">${icon(s.icon, 'size-[1.3rem]')}</span>` : ''}</dt>
      <dd class="stat-value"><span class="stat-num">${s.value}</span>${total ? `<span class="stat-of"> of ${s.of}${s.unit ? ` ${s.unit}` : ''}</span>` : ''}</dd>
      ${total ? `<dd class="progress stat-bar" data-tone="${bar}" aria-hidden="true"><span style="width: ${pct}%"></span></dd>` : ''}
      ${s.note ? `<dd class="stat-note">${s.note}</dd>` : ''}
    </div>`;
  }).join('');

  /* ── Menus (menu button pattern, as on AIROV) ────────────────────────────
     [data-menu] holds [data-menu-trigger] and [data-menu-panel]. Click or Enter / Space / ↓ opens it.
     ↑ ↓ Home End move between items, Esc, Tab, a click outside or a chosen link closes it. A panel with role="dialog"
     holds text and links, so there Tab moves through its links and closes it only when it leaves the panel. */
  function initMenu(root, { onOpen, onClose } = {}) {
    const trigger = root.querySelector('[data-menu-trigger]');
    const panel = root.querySelector('[data-menu-panel]');
    if (!trigger || !panel) return null;
    const isDialog = panel.getAttribute('role') === 'dialog';
    const items = () => [...panel.querySelectorAll(isDialog ? 'a[href], button:not([disabled])' : '[role^="menuitem"]:not([disabled])')];
    // On a phone the button can stand far to the right: keep the whole panel on the screen
    const fit = () => {
      panel.style.translate = '';
      const box = panel.getBoundingClientRect(), over = box.right - (document.documentElement.clientWidth - 16);
      if (over > 0) panel.style.translate = `${-Math.min(over, Math.max(0, box.left - 16))}px 0`;
    };
    const open = (focusItem) => {
      panel.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      onOpen?.();
      fit();
      if (focusItem === 'first') items()[0]?.focus();
      if (focusItem === 'last') items().at(-1)?.focus();
    };
    const close = ({ restoreFocus = false } = {}) => {
      if (panel.hidden) return;
      panel.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      onClose?.();
      if (restoreFocus) trigger.focus();
    };
    trigger.addEventListener('click', (e) => (panel.hidden ? open(e.detail === 0 ? 'first' : null) : close()));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); open('first'); }
      if (e.key === 'ArrowUp') { e.preventDefault(); open('last'); }
      if (e.key === 'Escape' && !panel.hidden) { e.preventDefault(); close(); }
    });
    panel.addEventListener('keydown', (e) => {
      const list = items();
      const i = list.indexOf(document.activeElement);
      if (e.key === 'Escape') { e.preventDefault(); close({ restoreFocus: true }); }
      else if (e.key === 'Tab') { if (!isDialog) close(); }
      else if (e.key === 'ArrowDown' && list.length) { e.preventDefault(); list[(i + 1) % list.length]?.focus(); }
      else if (e.key === 'ArrowUp' && list.length) { e.preventDefault(); list[i <= 0 ? list.length - 1 : i - 1]?.focus(); }
      else if (e.key === 'Home' && list.length) { e.preventDefault(); list[0]?.focus(); }
      else if (e.key === 'End' && list.length) { e.preventDefault(); list.at(-1)?.focus(); }
    });
    panel.addEventListener('click', (e) => { if (e.target.closest('a[href]')) close(); });   // also for a link to this page
    document.addEventListener('pointerdown', (e) => { if (!root.contains(e.target)) close(); });
    root.addEventListener('focusout', (e) => { if (e.relatedTarget && !root.contains(e.relatedTarget)) close(); });
    return { open, close };
  }

  /* ── Tabs: [role=tablist] with [role=tab][aria-controls]; the panels are [role=tabpanel] ──
     page.html#uploads opens that tab, on arrival and from a link on the page itself, and brings the tabs into view. */
  function initTabs(list, { onChange } = {}) {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const select = (tab, focus = false) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const panel = document.getElementById(t.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
      });
      if (focus) tab.focus();
      onChange?.(tab.dataset.tab || tab.id);
    };
    tabs.forEach((t) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        const i = tabs.indexOf(t);
        if (e.key === 'ArrowRight') { e.preventDefault(); select(tabs[(i + 1) % tabs.length], true); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); select(tabs[(i - 1 + tabs.length) % tabs.length], true); }
        if (e.key === 'Home') { e.preventDefault(); select(tabs[0], true); }
        if (e.key === 'End') { e.preventDefault(); select(tabs.at(-1), true); }
      });
    });
    const fromHash = () => tabs.find((t) => `#${t.dataset.tab}` === location.hash);
    const reveal = () => requestAnimationFrame(() => list.scrollIntoView({ block: 'nearest' }));
    const wanted = fromHash();
    select(wanted || tabs.find((t) => t.getAttribute('aria-selected') === 'true') || tabs[0]);
    if (wanted) reveal();
    window.addEventListener('hashchange', () => { const t = fromHash(); if (t) { select(t); reveal(); } });
    return { select: (name) => { const t = tabs.find((x) => x.dataset.tab === name); if (t) select(t); } };
  }

  /* ── Tooltips ────────────────────────────────────────────────────────────
     The tips are AIROV's: CSS only, text in data-tip, shown on hover and keyboard focus, placed by data-tip-up,
     -left, -right, -center, -start. This only moves a tip that would be cut off: just before it shows, its box is
     worked out for the side the markup asks for, and if that crosses the window or a scrolling or clipping parent
     (a table, a rounded panel), the first side that fits is used. Angular: MatTooltip / CDK overlay flip the same way. */
  const TIP_ATTRS = ['data-tip-up', 'data-tip-left', 'data-tip-right', 'data-tip-center', 'data-tip-start'];
  const tipRuler = Object.assign(document.createElement('span'), { className: 'pointer-events-none fixed -top-96 left-0 px-2 py-1 font-sans text-xs font-medium whitespace-nowrap opacity-0' });
  tipRuler.setAttribute('aria-hidden', 'true');
  function clipBox(el) {
    let box = { left: 0, top: 0, right: innerWidth, bottom: innerHeight };
    for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
      const cs = getComputedStyle(p);
      if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
        const r = p.getBoundingClientRect();
        box = { left: Math.max(box.left, r.left), top: Math.max(box.top, r.top), right: Math.min(box.right, r.right), bottom: Math.min(box.bottom, r.bottom) };
      }
    }
    return box;
  }
  function placeTip(el) {
    if (!el.dataset.tipPref) el.dataset.tipPref = TIP_ATTRS.filter((a) => el.hasAttribute(a)).join(' ') || 'below';
    if (!tipRuler.isConnected) document.body.append(tipRuler);
    tipRuler.textContent = el.dataset.tip;
    const w = tipRuler.offsetWidth, h = tipRuler.offsetHeight;
    const r = el.getBoundingClientRect(), clip = clipBox(el), gap = 6;
    const pref = el.dataset.tipPref.split(' ');
    const sideOf = (list) => (list.includes('data-tip-left') ? 'left' : list.includes('data-tip-right') ? 'right' : list.includes('data-tip-up') ? 'up' : 'below');
    const alignOf = (list) => (list.includes('data-tip-center') ? 'center' : list.includes('data-tip-start') ? 'start' : 'end');
    const box = (side, align) => {
      if (side === 'left' || side === 'right') {
        const left = side === 'left' ? r.left - 8 - w : r.right + 8, top = r.top + r.height / 2 - h / 2;
        return { left, right: left + w, top, bottom: top + h };
      }
      const top = side === 'up' ? r.top - gap - h : r.bottom + gap;
      const left = align === 'center' ? r.left + r.width / 2 - w / 2 : align === 'start' ? r.left : r.right - w;
      return { left, right: left + w, top, bottom: top + h };
    };
    const fits = (b) => b.left >= clip.left && b.right <= clip.right && b.top >= clip.top && b.bottom <= clip.bottom;
    const sides = [sideOf(pref), 'below', 'up', 'left', 'right'];
    const aligns = [alignOf(pref), 'end', 'center', 'start'];
    let pick = null;
    for (const side of sides) {
      for (const align of side === 'left' || side === 'right' ? ['end'] : aligns) if (fits(box(side, align))) { pick = [side, align]; break; }
      if (pick) break;
    }
    const [side, align] = pick || [sideOf(pref), alignOf(pref)];
    TIP_ATTRS.forEach((a) => el.removeAttribute(a));
    if (side !== 'below') el.setAttribute(`data-tip-${side}`, '');
    if (side === 'below' || side === 'up') { if (align === 'center') el.setAttribute('data-tip-center', ''); if (align === 'start') el.setAttribute('data-tip-start', ''); }
  }
  const onTip = (e) => { const el = e.target.closest?.('[data-tip]'); if (el) placeTip(el); };
  document.addEventListener('pointerover', onTip);
  document.addEventListener('focusin', (e) => { const host = e.target.closest?.('[data-tip]') || e.target.querySelector?.(':scope > [data-tip]'); if (host) placeTip(host); });

  /* ── Dialogs: <dialog class="dialog">; [data-close-dialog] closes the dialog it sits in ── */
  document.addEventListener('click', (e) => {
    const closer = e.target.closest('[data-close-dialog]');
    if (closer) closer.closest('dialog')?.close();
  });

  /* ── Toasts ──────────────────────────────────────────────────────────── */
  const TOAST_TONE = { info: 'text-info', success: 'text-ok', alert: 'text-alert' };
  const TOAST_ICON = { info: ICON.info, success: ICON.check, alert: ICON.alert };
  // The outlet is on the page from the start, so a screen reader reads the first toast too. An open dialog covers the
  // whole page, whatever the z-index, so while one is open the toasts are shown inside it.
  const outlet = Object.assign(document.createElement('div'), { className: 'pointer-events-none fixed inset-x-4 bottom-6 z-[100] flex flex-col items-center gap-2' });
  outlet.dataset.toastOutlet = '';
  outlet.setAttribute('role', 'status');
  document.addEventListener('close', (e) => { if (e.target.contains?.(outlet)) document.body.append(outlet); }, true);
  function toast(message, { tone = 'info', duration = 3600 } = {}) {
    const host = document.querySelector('dialog[open]') || document.body;
    if (outlet.parentElement !== host) host.append(outlet);
    const item = document.createElement('div');
    item.className = 'flex max-w-md translate-y-2 items-start gap-3 rounded-xl border border-ice/10 bg-hull/95 px-4 py-3 text-sm text-ice opacity-0 shadow-2xl shadow-shade/40 backdrop-blur transition duration-300';
    item.innerHTML = `<svg class="mt-px size-4 shrink-0 ${TOAST_TONE[tone]}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TOAST_ICON[tone]}</svg><span></span>`;
    item.querySelector('span').innerHTML = names(message);
    outlet.append(item);
    requestAnimationFrame(() => item.classList.remove('opacity-0', 'translate-y-2'));
    setTimeout(() => { item.classList.add('opacity-0', 'translate-y-2'); setTimeout(() => item.remove(), 320); }, duration);
  }

  /* ── Unsaved work ────────────────────────────────────────────────────────
     A page with work that can be lost sets SmartGeoRisk.unsaved = () => true or false (the anchor planner). For links and
     a reload the browser asks (beforeunload). Signing out and switching role change the session first, so they ask here,
     before anything changes: stay, and nothing has happened. go() then leaves without the browser asking again. */
  function leave(go) {
    if (!SmartGeoRisk.unsaved?.()) { go(); return; }
    const dlg = document.createElement('dialog');
    dlg.className = 'dialog';
    dlg.setAttribute('aria-labelledby', 'leave-title');
    dlg.innerHTML = `
      <div class="px-6 pt-6">
        <h2 id="leave-title" class="text-lg font-semibold">Leave without saving?</h2>
        <p class="mt-2 text-sm leading-relaxed text-ice/70">You have changes that aren't saved yet. They are lost if you leave now.</p>
      </div>
      <div class="mt-6 flex flex-col-reverse gap-2 border-t border-ice/[0.08] px-6 py-4 sm:flex-row sm:justify-end">
        <button type="button" class="btn btn-ghost" data-leave>Leave without saving</button>
        <button type="button" class="btn btn-primary" data-close-dialog>Stay on this page</button>
      </div>`;
    dlg.addEventListener('close', () => setTimeout(() => dlg.remove()));   // after a toast in it has moved out
    dlg.querySelector('[data-leave]').addEventListener('click', () => { SmartGeoRisk.unsaved = null; dlg.close(); go(); });
    document.body.append(dlg);
    dlg.showModal();
    dlg.querySelector('[data-close-dialog]').focus();
  }

  async function copy(text) {
    try { await navigator.clipboard.writeText(text); }
    catch {
      const area = Object.assign(document.createElement('textarea'), { value: text });
      area.style.position = 'fixed'; area.style.opacity = '0';
      document.body.append(area); area.select();
      try { document.execCommand('copy'); } catch {}
      area.remove();
    }
    toast('Copied');
  }

  /* ── App shell ───────────────────────────────────────────────────────────
     page:    the page's id (home, studies, data … reports, planner, fleet, handover, admin)
     context: 'study' (context bar with the seven steps), 'marine' (Planner, Fleet, Handover), or none */
  const NAV = [
    { id: 'home', label: 'Dashboard', href: 'home.html' },
    { id: 'studies', label: 'Studies', href: 'studies.html' },
    { id: 'marine', label: 'Marine', href: 'planner.html' },
    { id: 'admin', label: 'Administration', href: 'admin.html' },
  ];
  const SECTION = { home: 'home', studies: 'studies', data: 'studies', evidence: 'studies', hazards: 'studies', criteria: 'studies', screening: 'studies', review: 'studies', reports: 'studies', planner: 'marine', fleet: 'marine', handover: 'marine', admin: 'admin' };

  // Can this role open the page a link goes to? A link to a page outside the role's sections is left out, or shown as text.
  const PAGE_OF = () => Object.fromEntries([...NAV, ...STEPS, ...MARINE_TABS].map((p) => [p.href, p.id]));
  const canOpen = (href, user = currentUser()) => ROLES[user.role].nav.includes(SECTION[PAGE_OF()[href.split(/[?#]/)[0]]] || href);

  // The study workflow: the order follows the end-to-end process, from data to the approval package.
  const STEPS = [
    { id: 'data', label: 'Data', href: 'readiness.html', title: 'Data', does: 'Check the data is complete and fit to use' },
    { id: 'evidence', label: 'Evidence', href: 'evidence.html', title: 'Evidence', does: 'Verify what AI extracted from the reports' },
    { id: 'hazards', label: 'Hazards', href: 'hazards.html', title: 'Hazards', does: 'Check the mapped geohazards' },
    { id: 'criteria', label: 'Criteria', href: 'criteria.html', title: 'Criteria', does: 'Set the rules every location is checked against' },
    { id: 'screening', label: 'Screening', href: 'screening.html', title: 'Screening', does: 'Run the screening and compare the results' },
    { id: 'review', label: 'Review', href: 'review.html', title: 'Review', does: 'Get the discipline reviews and the approval' },
    { id: 'reports', label: 'Reports', href: 'reports.html', title: 'Reports', does: 'Export reports and check the audit trail' },
  ];
  const MARINE_TABS = [
    { id: 'planner', label: 'Anchor planner', href: 'planner.html', icon: 'anchor' },
    { id: 'fleet', label: 'Fleet library', href: 'fleet.html', icon: 'ship' },
    { id: 'handover', label: 'Handover', href: 'handover.html', icon: 'handover' },
  ];

  const logo = `
    <img src="assets/img/sgr-symbol-reversed.svg" alt="Smart GeoRisk" class="logo-for-dark h-7 w-auto sm:hidden" />
    <img src="assets/img/sgr-symbol.svg" alt="Smart GeoRisk" class="logo-for-light h-7 w-auto sm:hidden" />
    <img src="assets/img/sgr-logo-reversed.svg" alt="Smart GeoRisk" class="logo-for-dark h-8 w-auto max-sm:hidden" />
    <img src="assets/img/sgr-logo.svg" alt="Smart GeoRisk" class="logo-for-light h-8 w-auto max-sm:hidden" />`;

  const modeSwitch = `
    <div class="mode-switch mode-switch-compact" role="group" aria-label="Colour mode">
      <button type="button" data-set-mode="light" aria-pressed="false" aria-label="Light mode" data-tip="Light mode">
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>
      </button>
      <button type="button" data-set-mode="dark" aria-pressed="true" aria-label="Dark mode" data-tip="Dark mode">
        <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>
    </div>`;

  // A notification is shown to the roles that can open the page it is about
  const notesFor = (user) => D().notifications.filter((n) => canOpen(n.href, user));
  function readSet() { try { return new Set(JSON.parse(localStorage.getItem(READ_KEY)) || []); } catch { return new Set(); } }
  function saveRead(set) { try { localStorage.setItem(READ_KEY, JSON.stringify([...set])); } catch {} }

  function headerHTML(user, page) {
    const role = ROLES[user.role];
    const section = SECTION[page];
    const nav = NAV.filter((n) => role.nav.includes(n.id))
      .map((n) => `<a href="${n.href}" class="nav-link"${n.id === section ? ' aria-current="page"' : ''}>${n.label}</a>`).join('');
    const read = readSet();
    const notes = notesFor(user);
    const unread = notes.filter((n) => !read.has(n.id)).length;
    const switcher = user.demo ? `
          <div class="h-px bg-ice/[0.08]" role="separator"></div>
          <div class="p-1.5" role="group" aria-label="Switch role">
            <p class="px-2.5 pt-1.5 pb-1 text-xs font-medium text-ice/55">Switch role (demo)</p>
            <div class="role-list">${ROLE_GROUPS.map(([group, list]) => `
              <div class="role-group">
                <p class="group-label px-2.5 pt-2 pb-1">${group}</p>
                ${list.map(([key, r]) => `
                <button type="button" role="menuitemradio" aria-checked="${key === user.role}" class="menu-item aria-checked:bg-sea/15 aria-checked:text-ice light:aria-checked:bg-sea/[0.08]" data-switch-role="${key}">
                  ${roleTile(r.icon)}<span class="flex-1">${r.label}</span>${key === user.role ? icon('check', 'size-4 text-electric light:text-sea') : ''}
                </button>`).join('')}
              </div>`).join('')}
            </div>
          </div>` : '';

    return `
  <header class="sticky top-0 z-40 flex h-16 shrink-0 items-center gap-3 border-b border-ice/[0.07] bg-abyss/85 px-4 backdrop-blur-md max-lg:bg-abyss sm:gap-6 lg:px-6 light:border-ice/10">
    <a href="home.html" class="tap shrink-0 rounded-sm outline-offset-4 focus-visible:outline-2 focus-visible:outline-electric">${logo}</a>
    <nav aria-label="Main" class="strip flex min-w-0 gap-1 self-stretch">${nav}</nav>
    <div class="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2.5">
      <button type="button" class="btn btn-secondary btn-sm max-[52rem]:btn-icon" data-open-assistant aria-label="Open the assistant" data-tip="Ask about this page">
        ${icon('sparkles', 'size-4 text-electric light:text-sea')}<span class="max-[52rem]:hidden">Assistant</span>
      </button>

      <!-- ▼ app-notifications -->
      <div class="relative" data-menu data-notifications>
        <button type="button" class="btn btn-ghost btn-icon relative" data-menu-trigger aria-haspopup="${notes.length ? 'menu' : 'dialog'}" aria-expanded="false" aria-label="Notifications${unread ? `, ${unread} unread` : ''}" data-tip="Notifications">
          ${icon('bell', 'size-[18px]')}${unread ? `<span class="badge-dot" data-unread>${unread}</span>` : ''}
        </button>
        <div class="menu absolute top-full right-0 z-50 mt-2 max-h-[calc(100dvh-4.5rem)] w-[22rem] overflow-y-auto overscroll-contain max-sm:fixed max-sm:inset-x-4 max-sm:top-16 max-sm:w-auto" role="${notes.length ? 'menu' : 'dialog'}" aria-label="Notifications" data-menu-panel hidden>
          <div class="flex items-center justify-between gap-3 px-4 pt-3.5 pb-2">
            <p class="text-sm font-semibold">Notifications</p>
            ${notes.length ? '<button type="button" role="menuitem" class="link text-xs" data-mark-read>Mark all as read</button>' : ''}
          </div>
          <div class="p-1.5 pt-0">
            ${notes.map((n) => `
              <a href="${n.href}" role="menuitem" class="menu-item items-start" data-note="${n.id}" data-study="${n.study}">
                <span class="mt-1.5 size-2 shrink-0 rounded-full ${read.has(n.id) ? 'bg-transparent' : 'bg-electric light:bg-sea'}" data-note-dot></span>
                <span class="min-w-0 flex-1">
                  <span class="block text-sm font-semibold text-ice">${esc(n.title)}</span>
                  <span class="mt-0.5 block text-[13px] leading-snug font-normal text-ice/65">${names(n.text)}</span>
                  <span class="mt-1 block text-xs font-normal text-ice/45">${fmtShort(n.when)}</span>
                </span>
              </a>`).join('') || '<p class="px-2.5 pt-1 pb-3 text-sm text-ice/60">Nothing new for your role.</p>'}
          </div>
        </div>
      </div>
      <!-- ▲ app-notifications -->

      ${modeSwitch}

      <!-- ▼ app-user-menu -->
      <div class="relative" data-menu data-user-menu>
        <button type="button" class="user-chip" data-menu-trigger aria-haspopup="menu" aria-expanded="false">
          <span class="grid size-7 shrink-0 place-items-center rounded-full bg-sea text-white" aria-hidden="true">${icon(role.icon, 'size-4')}</span>
          <span class="person hidden max-w-36 truncate text-sm font-medium min-[52rem]:block">${esc(user.name)}</span>
          <span class="sr-only">Account menu</span>
          <svg class="chevron hidden size-4 shrink-0 text-ice/50 transition-transform sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON.chevron}</svg>
        </button>
        <!-- The person's details are text, so only the choices under them are the menu -->
        <div class="menu account-menu absolute top-full right-0 z-50 mt-2" tabindex="-1" data-menu-panel hidden>
          <dl class="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-2 px-4 pt-3.5 pb-3">
            <dt class="text-xs text-ice/55">Name</dt>
            <dd class="truncate text-sm font-semibold"><span class="person">${esc(user.name)}</span>${user.demo ? ' <span class="font-normal text-ice/55">(Demo)</span>' : ''}</dd>
            <dt class="text-xs text-ice/55">Role</dt>
            <dd><span class="inline-flex items-center gap-2 text-sm font-medium text-ice/85">${roleTile(role.icon, 'xs')}${role.label}</span></dd>
            ${user.demo ? '<dt class="text-xs text-ice/55">Mode</dt><dd class="text-xs text-ice/70">Demo · sample studies, nothing is kept</dd>' : ''}
          </dl>
          <div role="menu" aria-label="Account">
            ${switcher}
            <div class="h-px bg-ice/[0.08]" role="separator"></div>
            <div class="p-1.5" role="none">
              <button type="button" role="menuitem" class="menu-item" data-sign-out>${icon('signout')}Sign out</button>
            </div>
          </div>
        </div>
      </div>
      <!-- ▲ app-user-menu -->
    </div>
  </header>`;
  }

  function stagePill(s) {
    const stage = D().lifecycle[s.stage || 0];
    return `<span class="pill pill-sm pill-idle" data-tip="Stage ${stage.code} of S7: ${esc(stage.who.toLowerCase())}" data-tip-center><span class="font-mono text-[11px] text-ice/60">${stage.code}</span>${stage.name}</span>`;
  }
  const ENV = { offshore: ['Offshore', 'anchor'], onshore: ['Onshore', 'mountain'] };
  const envPill = (s) => `<span class="pill pill-sm pill-idle">${icon(ENV[s.env][1], 'size-3.5')}${ENV[s.env][0]}</span>`;

  function studySwitcherHTML(s) {
    return `
      <div class="relative min-w-0" data-menu data-study-switcher>
        <button type="button" data-menu-trigger aria-haspopup="menu" aria-expanded="false"
                class="-ml-2 flex max-w-[calc(100%+0.5rem)] min-w-0 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1 text-left transition-colors outline-offset-2 hover:bg-ice/[0.06] focus-visible:outline-2 focus-visible:outline-electric">
          <span class="shrink-0 font-mono text-[13px] whitespace-nowrap text-ice/55">${esc(s.id)}</span>
          <span class="truncate text-base font-semibold">${esc(s.name)}</span>
          ${icon('chevron', 'size-4 text-ice/50')}
        </button>
        <div class="menu absolute top-full left-0 z-50 mt-2 w-[min(28rem,calc(100vw-2rem))]" role="menu" aria-label="Switch study" data-menu-panel hidden>
          <p class="px-4 pt-3 pb-1.5 text-xs font-medium text-ice/55">Switch study</p>
          <div class="p-1.5 pt-0">
            ${study.all().map((x) => `
              <button type="button" role="menuitemradio" aria-checked="${x.id === s.id}" class="menu-item aria-checked:bg-sea/15 light:aria-checked:bg-sea/[0.08]" data-pick-study="${esc(x.id)}">
                <span class="min-w-0 flex-1">
                  <span class="block font-mono text-xs text-ice/60">${esc(x.id)}</span>
                  <span class="mt-0.5 block truncate">${esc(x.name)}</span>
                  <span class="mt-0.5 block text-xs font-normal text-ice/60">${ENV[x.env][0]} · ${D().lifecycle[x.stage || 0].code} ${D().lifecycle[x.stage || 0].name}${x.parent ? ` · working copy of ${esc(x.parent)}` : ''}</span>
                </span>
              </button>`).join('')}
          </div>
          <div class="h-px bg-ice/[0.08]"></div>
          <div class="p-1.5"><a href="studies.html" role="menuitem" class="menu-item">${icon('folder')}All studies</a></div>
        </div>
      </div>`;
  }

  // One honest label for results that can't be used to decide, with the reasons a click away.
  function illustrativeHTML(s) {
    if (!s.content) return '';
    return `
      <div class="relative" data-menu data-illustrative>
        <button type="button" class="pill pill-sm pill-warn cursor-pointer outline-offset-2 hover:border-warn/60 focus-visible:outline-2 focus-visible:outline-electric" data-menu-trigger aria-haspopup="dialog" aria-expanded="false">
          ${icon('warn', 'size-3.5')}Illustrative results
        </button>
        <div class="menu absolute top-full left-0 z-50 mt-2 w-[min(24rem,calc(100vw-2rem))] p-4 text-sm leading-relaxed" role="dialog" aria-label="Why results are illustrative" data-menu-panel hidden>
          <p class="font-semibold text-ice">Why results are illustrative</p>
          <p class="mt-1.5 text-ice/70">Every result for this study is watermarked and can't be used to decide, until both of these are fixed:</p>
          <ul class="mt-2.5 space-y-2 text-ice/80">
            <li class="flex gap-2">${stateMark('blocked', 'mt-0.5')}<span>3 datasets are missing. <a class="link" href="readiness.html">See Data</a></span></li>
            <li class="flex gap-2">${stateMark('attention', 'mt-0.5')}<span>The criteria set is a draft (v0.1). <a class="link" href="criteria.html">See Criteria</a></span></li>
          </ul>
          <p class="mt-3 text-xs text-ice/55">Source: ${esc(s.source || '')}. Values are illustrative screening parameters.</p>
        </div>
      </div>`;
  }

  function studyBarHTML(s, step) {
    const progress = s.content ? D().progress : {};
    return `
  <section aria-label="Study ${esc(s.id)}" class="border-b border-ice/[0.07] bg-trench/60 light:border-ice/10 light:bg-trench">
    <div class="mx-auto w-full max-w-[90rem] px-4 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2 pt-3">
        <a href="studies.html" class="tap hidden items-center gap-1 rounded-sm text-sm text-ice/55 outline-offset-2 hover:text-ice focus-visible:outline-2 focus-visible:outline-electric sm:flex">Studies ${icon('chevronRight', 'size-3.5')}</a>
        ${studySwitcherHTML(s)}
        <div class="flex flex-wrap items-center gap-2">${envPill(s)}${stagePill(s)}${illustrativeHTML(s)}</div>
      </div>
      <!-- A stepper, not a row of counts: each step opens with its state (done, needs attention, blocked, not started),
           the steps are joined by a line in workflow order, and the current one is ringed and underlined.
           The number is in the page heading ("Step 1 of 7") and read out to screen readers. -->
      <nav aria-label="Study steps" class="strip -mx-3 mt-1 flex items-center lg:overflow-visible">
        ${STEPS.map((st, i) => {
          const p = progress[st.id];
          const state = p ? p.state : 'todo';
          const note = p ? `${STATE_LABEL[p.state]}: ${p.note}` : 'No data yet';
          return `${i ? '<span class="step-line" aria-hidden="true"></span>' : ''}<a href="${st.href}" class="step-link"${st.id === step ? ' aria-current="page"' : ''}>
            <span class="flex items-center gap-2" data-tip="${esc(note)}" data-tip-center>${stateMark(state, 'step-mark', { tip: false })}<span class="sr-only">Step ${i + 1}: </span>${st.label}</span><span class="sr-only">. ${esc(note)}</span></a>`;
        }).join('')}
      </nav>
    </div>
  </section>`;
  }

  function marineBarHTML(page, s) {
    const name = `<span class="shrink-0 font-mono text-[13px] text-ice/55">${esc(s.id)}</span><span class="truncate">${esc(s.name)}</span>`;
    return `
  <section aria-label="Marine" class="border-b border-ice/[0.07] bg-trench/60 light:border-ice/10 light:bg-trench">
    <div class="mx-auto flex w-full max-w-[90rem] flex-wrap items-center justify-between gap-x-6 px-4 sm:px-6 lg:px-8">
      <nav aria-label="Marine operations" class="strip -mx-3 flex">
        ${MARINE_TABS.map((t) => `<a href="${t.href}" class="step-link"${t.id === page ? ' aria-current="page"' : ''}>${icon(t.icon)}${t.label}</a>`).join('')}
      </nav>
      <p class="flex min-w-0 items-center gap-2 py-2 text-sm text-ice/60">
        <span class="shrink-0">Uses study</span>
        ${canOpen('readiness.html')
          ? `<a href="readiness.html" data-study="${esc(s.id)}" class="tap flex min-w-0 items-center gap-1.5 rounded-sm font-medium text-ice outline-offset-2 hover:text-electric focus-visible:outline-2 focus-visible:outline-electric light:hover:text-sea">${name}</a>`
          : `<span class="flex min-w-0 items-center gap-1.5 font-medium text-ice">${name}</span>`}
      </p>
    </div>
  </section>`;
  }

  function nextStepHTML(step) {
    const i = STEPS.findIndex((s) => s.id === step);
    const prev = STEPS[i - 1];
    const next = STEPS[i + 1];
    const card = (st, dir) => `
      <a href="${st.href}" class="group flex flex-1 items-center gap-3.5 rounded-xl px-3 py-3 transition-colors outline-offset-2 hover:bg-ice/[0.04] focus-visible:outline-2 focus-visible:outline-electric ${dir === 'next' ? 'sm:flex-row-reverse sm:text-right' : ''}">
        <span class="grid size-9 shrink-0 place-items-center rounded-full border border-ice/12 text-ice/70 transition-colors group-hover:border-sea group-hover:bg-sea group-hover:text-white">${icon(dir === 'next' ? 'arrowRight' : 'arrowLeft')}</span>
        <span class="min-w-0"><span class="block text-xs text-ice/55">${dir === 'next' ? 'Next' : 'Previous'} · Step ${STEPS.indexOf(st) + 1}</span>
        <span class="block font-semibold">${st.title}</span><span class="block text-sm text-ice/55">${st.does}</span></span>
      </a>`;
    return `<nav aria-label="Step navigation" class="mt-10 flex flex-col gap-2 border-t border-ice/[0.07] pt-4 sm:flex-row light:border-ice/10">
      ${prev ? card(prev, 'prev') : '<span class="hidden flex-1 sm:block"></span>'}${next ? card(next, 'next') : '<span class="hidden flex-1 sm:block"></span>'}</nav>`;
  }

  // On the Data step the study's first upload starts right here (readiness.js draws what follows); the other steps lead to Data.
  function emptyStudyHTML(s, step) {
    const parent = s.parent ? study.get(s.parent) : null;
    if (step === 'data' && !parent) return '<div data-first-upload></div>';
    return `
    <section class="panel">
      <div class="empty py-16">
        <span class="empty-icon">${icon('database', 'size-6')}</span>
        <h1 class="mt-4 text-lg font-semibold">${parent ? 'This is a working copy' : 'No data in this study yet'}</h1>
        <p class="mt-1.5 max-w-md text-sm leading-relaxed text-ice/60">${parent
          ? `${esc(s.id)} holds the uploads released from ${esc(parent.id)}, so the original survey data never changes. Work on the study itself.`
          : `${STEPS.find((x) => x.id === step)?.title || 'This step'} needs survey data. Start in Data: upload a survey package and release it to the study.`}</p>
        <div class="mt-6 flex flex-wrap justify-center gap-2">
          ${parent ? `<button type="button" class="btn btn-primary" data-pick-study="${esc(parent.id)}">Open ${esc(parent.id)}</button>`
                   : `<a href="readiness.html" class="btn btn-primary">${icon('upload')}Go to Data</a>`}
          <a href="studies.html" class="btn btn-secondary">All studies</a>
        </div>
      </div>
    </section>`;
  }

  function noAccessHTML(user, page) {
    const role = ROLES[user.role];
    const home = NAV.find((n) => n.id === role.nav[1]) || NAV[0];
    return `
    <section class="panel">
      <div class="empty py-16">
        <span class="empty-icon">${icon('lock', 'size-6')}</span>
        <h1 class="mt-4 text-lg font-semibold">Not part of your role</h1>
        <p class="mt-1.5 max-w-md text-sm leading-relaxed text-ice/60">Your role, ${inSentence(role.label)}, doesn't use this page. Ask your administrator if you need access.</p>
        <div class="mt-6 flex flex-wrap justify-center gap-2"><a href="home.html" class="btn btn-primary">Go to Dashboard</a>${home.id !== 'home' ? `<a href="${home.href}" class="btn btn-secondary">${home.label}</a>` : ''}</div>
      </div>
    </section>`;
  }

  /* ── Strips: rows of links or tabs that scroll sideways on narrow screens (.strip) ──
     Brings the current item into view and marks the edges that hide more (data-fade), which the stylesheet fades out. */
  function initStrips() {
    document.querySelectorAll('.strip').forEach((strip) => {
      const fade = () => {
        const max = strip.scrollWidth - strip.clientWidth;
        const start = strip.scrollLeft > 2, end = strip.scrollLeft < max - 2;
        strip.dataset.fade = max < 3 ? 'none' : start && end ? 'both' : start ? 'start' : 'end';
      };
      const show = (item) => {
        if (!item || strip.scrollWidth <= strip.clientWidth) return;
        const a = item.getBoundingClientRect(), b = strip.getBoundingClientRect();
        strip.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2);
      };
      const refresh = () => { show(strip.querySelector('[aria-current="page"], [aria-selected="true"]')); fade(); };
      refresh();
      strip.addEventListener('scroll', fade, { passive: true });
      strip.addEventListener('click', (e) => show(e.target.closest('[role="tab"]')));
      if (window.ResizeObserver) new ResizeObserver(refresh).observe(strip);
      document.fonts?.ready.then(refresh);
    });
  }

  /* ── Tables and lists that scroll sideways ──
     When nothing in one can take the focus, the box itself can, so the arrow keys scroll it (Safari doesn't do this by itself).
     The edge that hides more fades out (data-fade), as on the strips. */
  function initScrollers() {
    document.querySelectorAll('.overflow-x-auto, ol.strip').forEach((box) => {
      const fade = () => {
        const max = box.scrollWidth - box.clientWidth, start = box.scrollLeft > 2, end = box.scrollLeft < max - 2;
        box.dataset.fade = max < 3 ? 'none' : start && end ? 'both' : start ? 'start' : 'end';
      };
      const check = () => {
        if (!box.classList.contains('strip')) fade();
        const alone = box.scrollWidth > box.clientWidth + 1 && !box.querySelector('a[href], button:not([disabled]), input, select, textarea, [tabindex="0"]');
        if (alone) box.tabIndex = 0; else box.removeAttribute('tabindex');
        const label = box.closest('[aria-labelledby]')?.getAttribute('aria-labelledby');
        if (box.tagName === 'DIV' && label) { box.setAttribute('role', 'group'); box.setAttribute('aria-labelledby', label); }
      };
      check();
      if (!box.classList.contains('strip')) box.addEventListener('scroll', fade, { passive: true });
      if (window.ResizeObserver) { const seen = new ResizeObserver(check); seen.observe(box); if (box.firstElementChild) seen.observe(box.firstElementChild); }
    });
  }

  /* Render the shell. Returns { user, study, ready }; ready is false when the page shows an empty or no-access state instead. */
  function initShell({ page, context = null, step = null, title } = {}) {
    const user = currentUser();
    const s = study.current();
    document.title = `${title || STEPS.find((x) => x.id === step)?.title || 'Workspace'} · Smart GeoRisk`;

    const header = document.querySelector('[data-app-header]');
    if (header) header.outerHTML = headerHTML(user, page);
    const bar = document.querySelector('[data-context-bar]');
    // The marine pages work on the study the anchor plans belong to, whichever study is open in Studies
    const planStudy = study.get(D().plans.find((p) => p.current)?.study) || s;
    if (bar) bar.outerHTML = context === 'study' ? studyBarHTML(s, step) : context === 'marine' ? marineBarHTML(page, planStudy) : '';

    let ready = true;
    const body = document.querySelector('[data-page-body]');
    const allowed = ROLES[user.role].nav.includes(SECTION[page]);
    if (!allowed && body) { body.innerHTML = noAccessHTML(user, page); ready = false; }
    else if (context === 'study' && !s.content && body) { body.innerHTML = emptyStudyHTML(s, step); ready = false; }
    const next = document.querySelector('[data-next-step]');
    if (next) next.outerHTML = context === 'study' && step && ready ? nextStepHTML(step) : '';

    document.body.append(outlet);
    document.querySelectorAll('[data-menu]').forEach((m) => initMenu(m));
    initStrips();
    setTimeout(initScrollers);   // once the page's own script has filled the tables

    // Notifications: open marks nothing; "Mark all as read" or opening one does
    const notes = document.querySelector('[data-notifications]');
    const markRead = (ids) => {
      const set = readSet(); ids.forEach((id) => set.add(id)); saveRead(set);
      const unread = notesFor(user).filter((n) => !set.has(n.id)).length;
      const badge = notes.querySelector('[data-unread]');
      if (badge) { if (unread) badge.textContent = unread; else badge.remove(); }
      notes.querySelector('[data-menu-trigger]').setAttribute('aria-label', `Notifications${unread ? `, ${unread} unread` : ''}`);
      ids.forEach((id) => { const dot = notes.querySelector(`[data-note="${id}"] [data-note-dot]`); dot?.classList.remove('bg-electric', 'light:bg-sea'); dot?.classList.add('bg-transparent'); });
    };
    notes?.querySelector('[data-mark-read]')?.addEventListener('click', () => markRead(notesFor(user).map((n) => n.id)));
    notes?.querySelectorAll('[data-note]').forEach((a) => a.addEventListener('click', () => markRead([a.dataset.note])));

    document.addEventListener('click', (e) => {
      const pick = e.target.closest('[data-pick-study]');
      if (pick) { study.set(pick.dataset.pickStudy); location.reload(); }
      // A task or a notification is about one study: open that one, even if another is active
      const about = e.target.closest('a[data-study]');
      if (about && study.current().id !== about.dataset.study) {
        study.set(about.dataset.study);
        if (about.pathname === location.pathname) { e.preventDefault(); history.replaceState(history.state, '', about.href); location.reload(); }
      }
      const role = e.target.closest('[data-switch-role]');
      // A new profile always starts on its Dashboard, whatever page the switch was made from.
      if (role) leave(() => {
        session.set({ ...(session.get() || {}), role: role.dataset.switchRole, demo: true });
        location.href = SmartGeoRisk.colorMode.carry('home.html');
      });
      if (e.target.closest('[data-sign-out]')) leave(() => { session.clear(); location.href = SmartGeoRisk.colorMode.carry('login.html'); });
      const cp = e.target.closest('[data-copy]');
      if (cp) copy(cp.dataset.copy);
    });

    return { user, study: s, ready };
  }

  window.SmartGeoRisk = {
    ...(window.SmartGeoRisk || {}),
    ROLES, ROLE_LABEL, ROLE_GROUPS, session, currentUser, can, whoCan, study, STEPS,
    ICON, icon, roleTile, iconButton, statStrip, note, person, names, STATUS, statusPill, stateMark, STATE_LABEL, envPill, stagePill,
    esc, fmtDate, fmtDateTime, fmtShort, fmtDay, fmtNumber, nowStamp, plural, inSentence, canOpen,
    initShell, initMenu, initTabs, initStrips, redraw, toast, copy,
  };
})();
