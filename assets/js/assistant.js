/* ──────────────────────────────────────────────────────────────────────────
   The assistant (prototype): one drawer, the same on every page

   It explains results and runs what-ifs. It can't approve, choose locations, change criteria or verify evidence:
   every number in an answer comes from the screening engine, and every step is written to the audit log.
   Open it from the header, or from any [data-open-assistant] button; data-ask="…" asks a question straight away.
   In this prototype it answers the suggested questions for each page.

   Angular: AssistantService (chat + what-if runs, confirm-before-run) + <app-assistant-drawer>.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const SG = window.SmartGeoRisk;
  const { icon, esc } = SG;
  const page = document.body.dataset.page || 'home';

  /* Suggested questions per page. A what-if needs a confirm before it runs, and never replaces the standard result. */
  const MISSING = 'pipelines and cables, structures and wellheads (both mandatory) and geotechnical data (conditional)';
  const ANSWERS = {
    'What should I do next?': () => {
      const role = SG.currentUser().role;
      const next = {
        'gis-analyst': 'Start with Data: release or reject the 2 uploads in quarantine, then upload the 3 missing datasets. Until they are in, every screening stays illustrative.',
        'geohazards-specialist': 'Open Evidence: 11 items extracted from the geophysical report need a specialist. Then check the mapped hazards: none of the 255 features has been checked yet.',
        'geotechnical-engineer': 'There is no CPT or borehole data in NS-0002 yet, and criterion C-OF-2 (soil suitability) depends on it. Ask the GIS analyst for it, then verify the soil statements in Evidence.',
        'hse-reviewer': 'Safety zones, habitat and restricted areas only have partial coverage. Check that dataset in Data, then the environmental statements in Evidence.',
        'engineering-approver': 'Criteria set CS-OF-ANCHOR-SEMISUB-DEMO v0.1 is a draft, and two exclusion rules (EX-OF-1, EX-OF-2) wait for your confirmation. No approval package is ready yet.',
        'operations-manager': 'Nothing needs your decision yet. NS-0002 is in Draft (S0): 3 datasets are missing, so it can\'t reach approval. Review shows what blocks it.',
        'marine': 'Plan SCN-OF-002 has a conflict: MP-01 and MP-02 have crossing lines. Open the anchor planner, then record a practicality statement in Handover.',
        'mooring-engineer': 'Fix the crossing lines between MP-01 and MP-02 in SCN-OF-002, save a new version and run the screening again.',
        'rig-move-coordinator': 'Start the rig move record in Handover: mobilisation date, approval route and unit. The handover pack becomes available at S5.',
        'system-admin': 'No study has role assignments yet. Assign the discipline reviewers to NS-0002 in Administration, so its reviews can start.',
      };
      return next[role] || next['gis-analyst'];
    },
    'Why can\'t this study run a governed screening?': `The evidence gate is blocked by 3 missing datasets: ${MISSING}. Missing data is never treated as safe, so every run stays illustrative and watermarked until they are uploaded and released. The criteria set is also a draft (v0.1).`,
    'What does each lifecycle stage mean?': 'S0 Draft: inputs are incomplete. S1 Illustrative: screened with draft criteria or a blocked gate. S2 Governed: approved criteria and data. S3 Specialist review. S4 Recommended: every review accepted. S5 Approved for engineering verification, by the engineering approver only. S6 and S7 are recorded from outside the platform. SX flags an approval at risk.',
    'What\'s missing for a governed run?': `Three datasets: ${MISSING}. Safety zones, habitat and restricted areas has partial coverage, which lowers confidence but doesn't block. Upload the missing data as a survey package or a single dataset; it waits in quarantine until a named person releases it.`,
    'Why are uploads held in quarantine?': 'Every upload is checked on the server (format, CRS, extent, schema) and held until a named person releases it, so nothing unchecked reaches a study. Released uploads go into the working copy USR-OFF-24ADE6; the original survey data never changes.',
    'Which evidence items mention boulders?': 'In the items shown here: EV-002, EV-003 and EV-006 (pages 3 and 4 of DOC-76B5E539). EV-003 is an interpretation ("possible boulders"), so it needs a specialist.',
    'What happens when I verify an item?': 'A verified item can raise confidence in the results that depend on it. Only verified evidence counts; extracted items stay unverified until a geohazards specialist, geotechnical engineer or HSE reviewer checks the quote, the values and the position against the report page.',
    'Which hazards are most common?': 'Sand-wave and dune crests: 201 of the 255 mapped features. Then seabed mounds (36), medium to large dunes (9), rough ground (5) and very large dunes (4). None has been checked by a specialist yet.',
    'Is "no data" the same as low hazard?': 'No. Areas without survey data are hatched and treated as unknown, never as low hazard. A location there can\'t pass an exclusion: it comes back Unknown (EX-OF-6).',
    'Explain hazard, risk, suitability and confidence': 'Hazard is what is on the seabed and how severe. Risk is likelihood × consequence, and needs an approved matrix (none yet, so risk shows Not classified). Suitability is how well a location meets the criteria: the worst criterion decides. Confidence is the weakest evidence grade a result depends on. They are kept apart on purpose.',
    'Why are EX-OF-3, 4 and 5 waiting for a value?': 'Each needs a distance or boundary from an approved source: the habitat distance (EX-OF-3), the safety-zone and restricted-area boundaries (EX-OF-4) and the buffers for geohazards classed as exclusions (EX-OF-5). The platform never invents these values.',
    'Why is MP-01 not ranked?': 'Three exclusions can\'t be checked: EX-OF-1 and EX-OF-2 need pipeline, cable and structure data, which is missing, and EX-OF-6 flags positions outside survey coverage. Unknown exclusions never enter the ranking. Confidence is Low and risk is Not classified.',
    'What happens if slope gets more weight?': 'Nothing changes: the method has no weights. Each location takes the band of its worst criterion. To test a different slope limit, use a what-if instead.',
    'What\'s stopping approval?': 'Three things: mandatory data is missing, the risk criteria aren\'t approved (no risk matrix yet) and no discipline reviews are recorded. Also, an illustrative study (S1) can\'t enter approval at all: it needs a governed run first (S2).',
    'Who has to review this study?': 'Four named discipline owners: Umar Hadhif (geohazards), Oliver Bennett (geotechnical), Charlotte Hughes (HSE and environment) and Najla Rose (marine). Then James Whitfield, the engineering approver, decides. Only that role can approve for engineering verification.',
    'What can I export now?': '5 of the 11 exports: the working hazard map, the explanation and evidence pack, the ranking table, the gap register and the audit extract. Four more need a risk run, which hasn\'t been made yet; the formal report and the engineering handover come from S5.',
    'Is the audit trail intact?': 'Yes. The log has 126 events and its hash chain is intact, so no event has been changed or removed. Every run freezes its data, criteria, engine version and random seed, so it can be re-run with the same result.',
    'Assess my current anchor pattern': 'MP-01 (SYN Semi-sub Alpha, 8 lines) can\'t be ranked yet: EX-OF-1, EX-OF-2 and EX-OF-6 are unknown, because pipeline, cable and structure data is missing and some anchors sit outside survey coverage. Confidence is Low. Lines that cross another unit\'s lines show as conflicts.',
    'Which anchors are close to mapped hazards?': () => {
      const near = SG.planner?.nearHazards?.();
      if (!near) return 'Open the anchor planner and ask again: I check the anchors of the plan on screen.';
      if (!near.length) return 'No anchor is within 320 m of a mapped hazard feature (the caution distance in C-OF-4).';
      return `Within 320 m of a mapped hazard (the caution distance in C-OF-4): ${near.map((n) => `${n.id} (${n.dist} m from ${n.label.toLowerCase()})`).join(', ')}. This is a distance check only: the anchors still need the missing pipeline data before they can be screened.`;
    },
    'Suggest other positions for an anchor': 'I don\'t suggest positions the method hasn\'t checked. Drag an anchor on the map (or select it and use the arrow keys), save a new version and run the screening: I\'ll explain the result. Positions outside survey coverage always come back Unknown.',
    'What geotechnical data is needed?': 'Criterion C-OF-2 needs the dominant soil class in each drag zone. The study has seabed sediment (grade C) but no CPT or borehole data. Adding it would raise confidence from Low and let the geotechnical engineer confirm C-OF-2.',
    'Which units can I plan with?': '4 of the 5 units in the library use seabed anchors: SYN Semi-sub Alpha (8 lines), SYN Moored Drillship Bravo (8), SYN Accommodation Charlie (6) and SYN Construction Support Delta (4). SYN DP Support Echo holds position without anchors, so it isn\'t screened for anchor locations. All are synthetic demonstration configurations.',
    'What does the handover need?': 'From S5 onwards: the handover pack with approved positions, bearings and distances, distances to pipelines and obstructions, seabed type and evidence, cautions and conditions, CRS and the approval reference. Engineering verification, mooring analysis and the installation approval are recorded from outside.',
    'Who can see each product?': 'GIS analysts, mooring engineers, marine captains and rig move coordinators use Marine operations. Specialists, approvers and managers use Studies. The system administrator manages people and access but never edits engineering content.',
  };
  const WHATIF = {
    'What if the slope limit is 14°?': {
      confirm: 'This runs C-OF-1 with a fail limit of 14° instead of 8.4°, beside the standard result. It is never governed and is recorded in the audit log.',
      result: 'What-if result (not governed): with a 14° slope limit, no candidate changes band, because MP-01 is held by unknown exclusions before suitability is scored. The standard result stays as it is.',
    },
    'Try pipeline clearance +100 m': {
      confirm: 'This adds 100 m to the EX-OF-1 clearances, beside the standard result. It is never governed and is recorded in the audit log.',
      result: 'What-if result (not governed): EX-OF-1 stays Unknown, because there is no pipeline or cable data to measure the clearance from. Upload the data first, then this what-if will tell you something.',
    },
    'Set matrix L3 × C4 to Very high': {
      confirm: 'This changes one cell of the demonstration matrix (Possible × Major: High → Very high), beside the standard result. It is never governed and is recorded in the audit log.',
      result: 'What-if result (not governed): no hazard in the register falls in L3 × C4 yet, so no risk class changes. Risk stays Not classified until a matrix is approved.',
    },
  };
  const SUGGEST = {
    home: ['What should I do next?', 'Why can\'t this study run a governed screening?', 'What does each lifecycle stage mean?'],
    studies: ['What does each lifecycle stage mean?', 'Why can\'t this study run a governed screening?'],
    data: ['What\'s missing for a governed run?', 'Why are uploads held in quarantine?', 'What geotechnical data is needed?'],
    evidence: ['Which evidence items mention boulders?', 'What happens when I verify an item?'],
    hazards: ['Which hazards are most common?', 'Is "no data" the same as low hazard?'],
    criteria: ['Explain hazard, risk, suitability and confidence', 'Why are EX-OF-3, 4 and 5 waiting for a value?', 'What if the slope limit is 14°?', 'Set matrix L3 × C4 to Very high'],
    screening: ['Why is MP-01 not ranked?', 'What happens if slope gets more weight?', 'Try pipeline clearance +100 m'],
    review: ['What\'s stopping approval?', 'Who has to review this study?'],
    reports: ['What can I export now?', 'Is the audit trail intact?'],
    planner: ['Assess my current anchor pattern', 'Which anchors are close to mapped hazards?', 'Suggest other positions for an anchor', 'What geotechnical data is needed?'],
    fleet: ['Which units can I plan with?'],
    handover: ['What does the handover need?', 'Assess my current anchor pattern'],
    admin: ['Who can see each product?', 'Is the audit trail intact?'],
  };
  const CONTEXT = { home: 'Dashboard', studies: 'Studies', data: 'Data', evidence: 'Evidence', hazards: 'Hazards', criteria: 'Criteria', screening: 'Screening', review: 'Review', reports: 'Reports', planner: 'Anchor planner', fleet: 'Fleet library', handover: 'Handover', admin: 'Administration' };

  const study = SG.study.current();
  const drawer = document.createElement('aside');
  drawer.className = 'drawer';
  drawer.setAttribute('aria-hidden', 'true');
  drawer.setAttribute('aria-labelledby', 'assistant-title');
  drawer.innerHTML = `
    <div class="flex items-center gap-3 border-b border-ice/[0.08] px-5 py-4">
      <span class="grid size-8 place-items-center rounded-lg bg-sea/15 text-electric light:text-sea">${icon('sparkles')}</span>
      <div class="min-w-0 flex-1">
        <h2 id="assistant-title" class="font-semibold">Assistant</h2>
        <p class="truncate text-xs text-ice/55">${esc(CONTEXT[page] || 'Workspace')}${study?.content ? ` · ${esc(study.id)}` : ''}</p>
      </div>
      <button type="button" class="btn btn-ghost btn-icon btn-sm" data-close-assistant aria-label="Close the assistant" data-tip="Close">${icon('x')}</button>
    </div>
    <div class="scroll-thin flex-1 space-y-4 overflow-y-auto px-5 py-5" data-thread aria-live="polite">
      <div class="text-sm leading-relaxed text-ice/80">
        <p>Ask about this page: what a result means, what is missing, or what would change if a limit were different.</p>
        <p class="mt-2 text-ice/60">I can't approve, choose locations, change criteria or verify evidence. Those stay with named people.</p>
      </div>
      <div class="flex flex-wrap gap-2" data-suggest>
        ${(SUGGEST[page] || SUGGEST.home).map((q) => `<button type="button" class="chip h-auto min-h-8 py-1.5 text-left whitespace-normal" data-q="${esc(q)}">${WHATIF[q] ? `<span class="font-mono text-[10px] tracking-wider text-warn uppercase">What-if</span>` : ''}${esc(q)}</button>`).join('')}
      </div>
    </div>
    <form class="border-t border-ice/[0.08] p-4" data-ask-form>
      <label for="assistant-input" class="sr-only">Ask the assistant</label>
      <div class="flex items-end gap-2">
        <textarea id="assistant-input" rows="2" class="field h-auto min-h-[2.75rem] resize-none py-2.5" placeholder="Ask about a result, a gap or a rule…"></textarea>
        <button type="submit" class="btn btn-primary btn-icon" aria-label="Send" data-tip="Send" data-tip-up>${icon('send')}</button>
      </div>
      <details class="mt-3 text-xs text-ice/55">
        <summary class="tap cursor-pointer rounded-sm font-medium text-ice/70 outline-offset-2 hover:text-ice focus-visible:outline-2 focus-visible:outline-electric">How the assistant works</summary>
        <ol class="mt-2 list-decimal space-y-1 pl-4 leading-relaxed">
          <li>It checks the evidence gate first. If the gate is blocked, results stay illustrative.</li>
          <li>You confirm every run and what-if before it starts.</li>
          <li>The screening engine does the work. The assistant can't edit criteria or clear exclusions.</li>
          <li>It reads the frozen results, and its numbers are checked against the run.</li>
          <li>It drafts an explanation. Nothing is approved automatically, and every step is in the audit log.</li>
        </ol>
        <p class="mt-2">Runs on a local model. Study data stays on your network.</p>
      </details>
    </form>`;
  document.body.append(drawer);

  const thread = drawer.querySelector('[data-thread]');
  const input = drawer.querySelector('#assistant-input');
  let opener = null;

  const bubble = (who, html) => {
    const d = document.createElement('div');
    d.className = who === 'you' ? 'ml-8 rounded-xl rounded-br-sm bg-sea/15 px-3.5 py-2.5 text-sm light:bg-sea/[0.08]' : 'mr-4 text-sm leading-relaxed text-ice/85';
    d.innerHTML = html;
    thread.append(d);
    thread.scrollTop = thread.scrollHeight;
    return d;
  };
  function answer(q) {
    bubble('you', SG.names(q));
    const typing = bubble('ai', `<span class="inline-flex items-center gap-2 text-ice/55">${icon('sparkles', 'size-3.5 animate-pulse')}Thinking…</span>`);
    setTimeout(() => {
      if (WHATIF[q]) {
        typing.innerHTML = `<p>${esc(WHATIF[q].confirm)}</p>
          <div class="mt-3 flex gap-2"><button type="button" class="btn btn-primary btn-sm" data-run-whatif="${esc(q)}">${icon('play', 'size-3.5')}Run what-if</button><button type="button" class="btn btn-ghost btn-sm" data-cancel-whatif>Cancel</button></div>`;
        if (!SG.can('what-if')) typing.querySelector('[data-run-whatif]').disabled = true, typing.insertAdjacentHTML('beforeend', SG.note(`What-ifs are run by ${SG.whoCan('what-if')}.`, { cls: 'mt-2' }));
        return;
      }
      const a = ANSWERS[q];
      typing.innerHTML = `<p>${SG.names(typeof a === 'function' ? a() : a || 'In this prototype I answer the suggested questions for each page. Try one of them.')}</p>`;
    }, 650);
  }
  drawer.addEventListener('click', (e) => {
    const q = e.target.closest('[data-q]');
    if (q) answer(q.dataset.q);
    const run = e.target.closest('[data-run-whatif]');
    if (run) {
      const box = run.closest('div').parentElement;
      box.innerHTML = `<p class="mb-1 inline-flex items-center gap-1.5 rounded-md border border-warn/30 bg-warn/10 px-2 py-0.5 font-mono text-[10px] tracking-wider text-warn uppercase">What-if · not governed</p><p>${esc(WHATIF[run.dataset.runWhatif].result)}</p>`;
      SG.toast('What-if recorded in the audit log');
    }
    if (e.target.closest('[data-cancel-whatif]')) e.target.closest('[data-cancel-whatif]').closest('div').parentElement.innerHTML = '<p class="text-ice/55">Cancelled. Nothing ran.</p>';
    if (e.target.closest('[data-close-assistant]')) close();
  });
  drawer.querySelector('[data-ask-form]').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim(); if (!q) return;
    input.value = '';
    // As typed on any keyboard: phones write curly quotes, and people leave out the question mark
    const plain = (t) => t.toLowerCase().replace(/[‘’]/g, '\'').replace(/[“”]/g, '"').replace(/\s+/g, ' ').replace(/[?.!\s]+$/, '');
    const match = Object.keys({ ...ANSWERS, ...WHATIF }).find((k) => plain(k) === plain(q));
    answer(match || q);
  });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); drawer.querySelector('[data-ask-form]').requestSubmit(); } });

  function open(question) {
    opener = document.activeElement;
    drawer.setAttribute('aria-hidden', 'false');
    drawer.removeAttribute('inert');
    document.querySelectorAll('[data-open-assistant]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    // On a touch screen the focus goes to the close button: in the text field the keyboard would cover the suggestions
    const start = matchMedia('(pointer: coarse)').matches ? drawer.querySelector('[data-close-assistant]') : input;
    if (question) answer(question); else setTimeout(() => start.focus(), 120);
  }
  function close() {
    drawer.setAttribute('aria-hidden', 'true');
    drawer.setAttribute('inert', '');
    document.querySelectorAll('[data-open-assistant]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
    opener?.focus?.();
  }
  drawer.setAttribute('inert', '');
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-open-assistant]');
    if (b) { if (drawer.getAttribute('aria-hidden') === 'false' && !b.dataset.ask) close(); else open(b.dataset.ask); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer.getAttribute('aria-hidden') === 'false' && !document.querySelector('[data-menu-panel]:not([hidden])')) close(); });

  SG.assistant = { open, close, ask: (q) => open(q) };
})();
