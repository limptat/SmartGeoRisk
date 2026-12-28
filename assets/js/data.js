/* ──────────────────────────────────────────────────────────────────────────
   Smart GeoRisk sample data (prototype)

   Everything the workspace pages show comes from here, so the pages stay in step.
   The content is taken from the Smart GeoRisk demo study (Dudgeon OWF survey data, 2013)
   and its illustrative screening. Replace this file with API calls in production.

   Angular mapping
     DATA.studies, DATA.datasets …  → StudyService, DatasetService, EvidenceService … (HTTP)
     DATA.people                    → DirectoryService
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  /* ── People: one demo person per role (the ten roles in the Smart GeoRisk role guides).
     Roles and what each can see and do are defined in app.js (ROLES). */
  // lastLogin: the person's previous sign-in (sample), shown in the Dashboard's profile header
  const people = [
    { id: 'w.hafzan', name: 'Widad Hafzan', role: 'gis-analyst', lastLogin: '2026-12-14T16:12:00' },
    { id: 'u.hadhif', name: 'Umar Hadhif', role: 'geohazards-specialist', lastLogin: '2026-12-14T09:15:00' },
    { id: 'o.bennett', name: 'Oliver Bennett', role: 'geotechnical-engineer', lastLogin: '2026-12-12T11:02:00' },
    { id: 'c.hughes', name: 'Charlotte Hughes', role: 'hse-reviewer', lastLogin: '2026-12-14T00:46:00' },
    { id: 'j.whitfield', name: 'James Whitfield', role: 'engineering-approver', lastLogin: '2026-12-11T15:30:00' },
    { id: 'n.arumi', name: 'Naira Arumi', role: 'operations-manager', lastLogin: '2026-12-13T08:55:00' },
    { id: 'n.rose', name: 'Najla Rose', role: 'marine', lastLogin: '2026-12-14T07:20:00' },
    { id: 't.reid', name: 'Thomas Reid', role: 'mooring-engineer', lastLogin: '2026-12-13T14:05:00' },
    { id: 'e.carter', name: 'Emily Carter', role: 'rig-move-coordinator', lastLogin: '2026-12-10T10:45:00' },
    { id: 'd.brooks', name: 'Daniel Brooks', role: 'system-admin', lastLogin: '2026-12-14T18:10:00' },
  ];

  /* ── Study lifecycle: S0 → S7. The platform can move a study up to S5; S6 and S7 are recorded from outside. */
  const lifecycle = [
    { code: 'S0', name: 'Draft', who: 'Analyst inputs' },
    { code: 'S1', name: 'Illustrative screen', who: 'Watermarked results' },
    { code: 'S2', name: 'Governed screen', who: 'Approved criteria and data' },
    { code: 'S3', name: 'Specialist review', who: 'Named discipline owners' },
    { code: 'S4', name: 'Recommended', who: 'All conditions acknowledged' },
    { code: 'S5', name: 'Approved for verification', who: 'Engineering approver only' },
    { code: 'S6', name: 'Verification recorded', who: 'External reference' },
    { code: 'S7', name: 'Released', who: 'Recorded from outside the platform' },
  ];
  // SX: superseded, withdrawn, or approval at risk because new data or criteria affect it. Shown as a flag, not a step.
  const atRisk = { code: 'SX', name: 'Approval at risk', who: 'System flag, confirmed by a person' };

  /* ── Studies ─────────────────────────────────────────────────────────────
     NS-0002 is the full demo study. USR-OFF-24ADE6 is its working copy: released uploads go there, so the
     original survey data never changes. The other two have no content yet (they show the empty states). */
  const studies = [
    {
      id: 'NS-0002', name: 'Dudgeon OWF – anchor location screening (2013)', env: 'offshore', stage: 0,
      project: null, owner: 'Widad Hafzan', created: '2026-12-09T10:41:00', updated: '2026-12-14T16:36:00',
      source: 'Dudgeon OWF survey data (2013)', crs: 'EPSG:32631', crsName: 'WGS 84 / UTM zone 31N', vertical: 'LAT',
      revision: '6c6013a8c216', area: 'Export cable corridor and wind farm block, north Norfolk',
      content: true, workingCopy: 'USR-OFF-24ADE6',
    },
    {
      id: 'USR-OFF-24ADE6', name: 'Dudgeon OWF – survey package and reports (2013)', env: 'offshore', stage: 0,
      project: null, owner: 'Widad Hafzan', created: '2026-12-12T09:12:00', updated: '2026-12-14T00:47:00',
      parent: 'NS-0002', crs: 'EPSG:32631', content: false,
    },
    {
      id: 'NS-0003', name: 'Gippsland CarbonNet seabed survey', env: 'offshore', stage: 0,
      project: null, owner: 'Widad Hafzan', created: '2026-12-11T03:20:00', updated: '2026-12-11T03:20:00',
      crs: 'EPSG:28355', content: false,
    },
    {
      id: 'NS-0001', name: 'Test study', env: 'offshore', stage: 0,
      project: 'PRJ-0001', owner: 'Widad Hafzan', created: '2026-12-09T10:28:00', updated: '2026-12-09T10:28:00',
      crs: 'EPSG:32631', content: false,
    },
  ];

  const projects = [
    { id: 'PRJ-0001', name: 'Test 1' },
    { id: 'PRJ-0002', name: 'Test 2' },
  ];

  /* ── Where NS-0002 stands in each step of the study workflow ─────────────
     state: done | attention | blocked | todo.  Shown in the study bar and on the Dashboard. */
  const progress = {
    data:      { state: 'blocked',   note: '3 datasets missing' },
    hazards:   { state: 'attention', note: '0 of 255 features checked' },
    evidence:  { state: 'attention', note: '98 items to verify' },
    criteria:  { state: 'attention', note: 'Criteria are a draft' },
    screening: { state: 'attention', note: '2 illustrative runs' },
    review:    { state: 'todo',      note: 'Not started (S0 Draft)' },
    reports:   { state: 'todo',      note: '5 of 11 exports ready' },
  };

  /* ── Data: dataset catalogue (15) ───────────────────────────────────── */
  const datasets = [
    { id: 'NSD-26CF8FD4E4', name: 'Bathymetry', source: 'interpolated from Bathymetry_Contours', status: 'valid', grade: 'C', type: 'Raster', acquired: '2013-05-01' },
    { id: 'NSD-A3A1BEA72F', name: 'Seabed slope', source: 'derived from bathymetry', status: 'valid', grade: 'C', type: 'Raster', acquired: '2013-05-01' },
    { id: 'NSD-67E0E50F95', name: 'Survey coverage', source: 'Survey_Keysheet', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-0A9D19594E', name: 'Seabed sediment', source: 'Sediment_Primary_Ply', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-CC40794E81', name: 'Side-scan sonar contacts', source: 'SSS_Contacts', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-1B42AFFA44', name: 'Magnetometer and UXO targets', source: 'UXO_Risk_Target', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-93A7DAF915', name: 'Seabed features – mounds and rough ground', source: 'Seabed_Feature_Ply', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-46A2994B76', name: 'Seabed features – dunes', source: 'Seabed_Feature_Ply', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-1E60EAD837', name: 'Dune crests', source: 'Seabed_Feature_Arc, 25 m band', status: 'valid', grade: 'B', type: 'Vector', acquired: '2013-05-01' },
    { id: 'NSD-770DE594F1', name: 'Wreck exclusion areas', source: 'Wrecks, 100 m', status: 'partial', grade: 'B', type: 'Vector', acquired: '2013-05-01', note: 'Partial coverage' },
    { id: 'NSD-4F14AFCD90', name: 'Geological units', source: 'Geologic_Feature_ply', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01', note: 'Risk not classified' },
    { id: 'NSD-184350919A', name: 'Linear seabed features', source: 'pipelines or anchor chain seen in the data, status unknown', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01', display: true },
    { id: 'NSD-AAF7BADED1', name: 'Isochrons – sub-surface horizon', source: 'simplified to 2 m', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01', display: true },
    { id: 'NSD-7EE0D6D49A', name: 'Lines of profile', source: 'survey lines', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01', display: true },
    { id: 'NSD-5C0B21E7A3', name: 'Chart index', source: 'survey chart sheets', status: 'valid', grade: 'C', type: 'Vector', acquired: '2013-05-01', display: true },
  ];

  /* ── Data: the evidence gate. A governed run needs every mandatory item valid. Missing is never treated as safe. */
  const gate = [
    { name: 'Bathymetry (MBES)', need: 'Mandatory', grade: 'C', status: 'valid' },
    { name: 'Seabed features and shallow geohazards', need: 'Mandatory', grade: 'B', status: 'valid' },
    { name: 'Pipelines and cables', need: 'Mandatory', grade: 'D', status: 'missing', blocking: true },
    { name: 'Structures and wellheads', need: 'Mandatory', grade: 'D', status: 'missing', blocking: true },
    { name: 'Safety zones, habitat and restricted areas', need: 'Mandatory', grade: 'B', status: 'partial', note: 'Partial coverage' },
    { name: 'Survey coverage', need: 'Mandatory', grade: 'B', status: 'valid' },
    { name: 'Seabed contacts', need: 'Mandatory', grade: 'B', status: 'valid' },
    { name: 'Seabed soils', need: 'Conditional', grade: 'C', status: 'valid' },
    { name: 'Geotechnical data (CPT / boreholes)', need: 'Conditional', grade: 'D', status: 'missing', blocking: true },
  ];

  /* ── Data: uploads. Every upload is checked, then held in quarantine until a named person releases it. */
  const uploads = [
    { id: 'PKG-F5794E6A', file: 'ST13504_DOWF_WGS84UTM31_V3_20130414_102_risk_package.zip', kind: 'Survey package', reports: 'Geophysical', qc: 'Accepted with warnings', status: 'released', by: 'Widad Hafzan', when: '2026-12-12T09:12:00' },
    { id: 'PKG-8B444DBE', file: 'Seismic_Water_Bottom_Anomalies_-6189337868398244614.zip', kind: 'Survey package', reports: 'None', qc: 'Waiting for release', status: 'quarantine', by: 'Widad Hafzan', when: '2026-12-13T11:05:00' },
    { id: 'PKG-A7A84490', file: 'ST13504_DOWF_WGS84UTM31_V3_20130414_102.gdb.zip', kind: 'Survey package', reports: 'None', qc: 'Waiting for release', status: 'quarantine', by: 'Widad Hafzan', when: '2026-12-13T11:09:00' },
  ];

  /* ── Hazards: what the survey data shows (255 mapped features) ───────── */
  const hazardTypes = [
    { id: 'dune-crest', name: 'Sand-wave and dune crests', detail: 'Mobile bedform, 25 m band', group: 'Scour and mobile bedforms', count: 201, ids: 'SFA-CREST-0002 …', level: 1 },
    { id: 'dunes-ml', name: 'Medium to large dunes', detail: 'Mobile bedforms', group: 'Seabed instability', count: 9, ids: 'SFP-DUNE-0042, SFP-DUNE-0043, SFP-DUNE-0044 …', level: 2 },
    { id: 'dunes-vl', name: 'Very large dunes', detail: 'Mobile bedforms', group: 'Seabed instability', count: 4, ids: 'SFP-DUNE-0051, SFP-DUNE-0052, SFP-DUNE-0053 …', level: 3 },
    { id: 'rough', name: 'Rough ground', detail: '', group: 'Shallow geohazards', count: 5, ids: 'SFP-MND-0037, SFP-MND-0038, SFP-MND-0039 …', level: 2 },
    { id: 'mounds', name: 'Seabed mounds', detail: 'Subcrop or outcrop', group: 'Shallow geohazards', count: 36, ids: 'SFP-MND-0001, SFP-MND-0002, SFP-MND-0003 …', level: 2 },
  ];

  // The hazard types the method covers, and the practice each one comes from
  const hazardCatalogue = [
    { name: 'Pockmarks and fluid-escape features', refs: 'IOGP 373-18-1 · ISO 19901-10' },
    { name: 'Shallow gas (blanking, bright spots, seeps)', refs: 'IOGP 373-18-1' },
    { name: 'Slope instability and mass-transport deposits', refs: 'ISO 19901-10 · ISO 19901-8' },
    { name: 'Faults reaching or near the seabed', refs: 'IOGP 373-18-1 · ISO 19901-10' },
    { name: 'Boulders and seabed obstructions', refs: 'ISO 19901-10' },
    { name: 'Debris and man-made objects', refs: 'IOGP 373-18-1' },
    { name: 'Buried channels and variable soils', refs: 'ISO 19901-8 · ISO 19901-10' },
  ];

  // Map layers, grouped as on the Hazards page. available: false means no data for this study yet.
  const layers = [
    { group: 'Geohazards', items: [
      { id: 'hazards', name: 'Composite hazard', on: true },
      { id: 'shallow', name: 'Shallow geohazards', on: true },
      { id: 'instability', name: 'Seabed instability', on: true },
      { id: 'bedforms', name: 'Scour and mobile bedforms', on: true },
    ] },
    { group: 'Base data', items: [
      { id: 'bathymetry', name: 'Bathymetry', on: true },
      { id: 'slope', name: 'Seabed slope', on: false },
      { id: 'sediment', name: 'Seabed sediment', on: false },
      { id: 'contacts', name: 'Seabed contacts', note: 'Includes AI suggestions to check', on: true },
      { id: 'geotech', name: 'Geotechnical points (CPT / BH)', available: false },
    ] },
    { group: 'Infrastructure and constraints', items: [
      { id: 'pipelines', name: 'Pipelines and cables', available: false },
      { id: 'wrecks', name: 'Wreck exclusion areas', note: 'Partial coverage', on: true },
      { id: 'linear', name: 'Linear seabed features', note: 'Display only', on: false },
    ] },
    { group: 'Reference', items: [
      { id: 'coverage', name: 'Survey coverage', on: true },
      { id: 'profiles', name: 'Lines of profile', note: 'Display only', on: false },
      { id: 'gaps', name: 'No data and gaps', on: true },
    ] },
  ];

  /* ── Evidence extracted from the reports. Nothing is verified automatically. */
  const reports = [
    { id: 'DOC-76B5E539', title: 'Geophysical site investigation report', kind: 'Geophysical', pages: 109, text: 'Native text', crs: 'Not stated', by: 'Widad Hafzan', items: 98, unlocated: 96 },
  ];
  const evidenceCounts = { unverified: 87, review: 11, verified: 0, rejected: 0, insufficient: 0 };
  const evidence = [
    { id: 'EV-001', doc: 'DOC-76B5E539', page: 2, kind: 'Observation', topic: 'Buried channel', quote: 'distinct channel feature was visible within bathymetry data at approximately KP 25.5 to KP', state: 'unverified' },
    { id: 'EV-002', doc: 'DOC-76B5E539', page: 3, kind: 'Observation', topic: 'Boulders', quote: 'The majority of these SSS contacts are likely to be boulders.', state: 'unverified' },
    { id: 'EV-003', doc: 'DOC-76B5E539', page: 3, kind: 'Interpretation', topic: 'Boulders', quote: 'There is a greater density of SSS obstructions (possible boulders) where the Bolders Ban…', state: 'review' },
    { id: 'EV-004', doc: 'DOC-76B5E539', page: 4, kind: 'Observation', topic: 'Buried channel', quote: 'Sediments sandbanks and within some channels.', state: 'unverified' },
    { id: 'EV-005', doc: 'DOC-76B5E539', page: 4, kind: 'Observation', topic: 'Buried channel', quote: 'Botney Cut Palaeochannels infilled with well-structured', state: 'unverified' },
    { id: 'EV-006', doc: 'DOC-76B5E539', page: 4, kind: 'Observation', topic: 'Boulders', quote: 'Large cobbles and boulders', state: 'unverified' },
    { id: 'EV-007', doc: 'DOC-76B5E539', page: 4, kind: 'Observation', topic: 'Buried channel', quote: 'Swarte Bank Glacial channels infilled with stiff clays and', state: 'unverified' },
    { id: 'EV-008', doc: 'DOC-76B5E539', page: 8, kind: 'Observation', topic: 'Buried channel', quote: 'Figure 5.5 Top: Magnetometer analytical signal grid showing geological channel', state: 'unverified' },
  ];
  const evidenceGrades = [
    { grade: 'A', text: 'Authoritative: a current survey with full coverage, or a verified specialist interpretation.' },
    { grade: 'B', text: 'Verified by a specialist, with limited coverage or age.' },
    { grade: 'C', text: 'Inferred, quality-limited or partial coverage. Lowers confidence.' },
    { grade: 'D', text: 'Missing, expired or unverified. Treated as unknown, never as favourable.' },
  ];

  /* ── Risk: the screening method, criteria, exclusions and the demonstration matrix ── */
  const criteriaSet = { id: 'CS-OF-ANCHOR-SEMISUB-DEMO', version: 'v0.1', state: 'Draft' };
  const method = [
    { id: 'gate', name: 'Evidence gate', state: 'blocked', note: '3 gaps' },
    { id: 'prep', name: 'Hazard preparation', state: 'done', note: 'No warnings' },
    { id: 'exclusions', name: 'Exclusions', state: 'attention', note: '3 rules need a value' },
    { id: 'cautions', name: 'Cautions', state: 'done', note: 'No warnings' },
    { id: 'limits', name: 'Criteria limits', state: 'attention', note: 'Draft criteria' },
    { id: 'suitability', name: 'Suitability', state: 'todo', note: 'Runs with the screening' },
    { id: 'confidence', name: 'Confidence', state: 'todo', note: 'Runs with the screening' },
    { id: 'ranking', name: 'Sensitivity and ranking', state: 'todo', note: 'Runs with the screening' },
  ];
  const criteria = [
    { id: 'C-OF-1', name: 'Seabed slope in the drag zone and at the final anchor', stat: 'Maximum over the drag-zone corridor', pass: '≤ 5.2°', caution: '5.2–8.4°', fail: '> 8.4°', owner: 'Geohazards specialist' },
    { id: 'C-OF-2', name: 'Seabed soil suitability for the anchor type', stat: 'Dominant class in the drag zone', pass: 'Soft to firm clay, medium dense sand, very soft clay, stiff clay', caution: 'Dense sand or gravel', fail: 'Thin veneer over rock', owner: 'Geotechnical engineer' },
    { id: 'C-OF-3', name: 'Seabed contact and debris density', stat: 'Contacts per hectare in the drag zone and grounded line', pass: '≤ 2 per ha', caution: '2–4 per ha', fail: '> 4 per ha', owner: 'Geohazards specialist' },
    { id: 'C-OF-4', name: 'Distance to the nearest caution geohazard', stat: 'Minimum distance from any part of the footprint', pass: '≥ 320 m', caution: '140–320 m', fail: '< 140 m', owner: 'Geohazards specialist' },
    { id: 'C-OF-5', name: 'Clearance margin beyond the required infrastructure distance', stat: 'Minimum margin over the required distance', pass: '≥ 120 m', caution: '40–120 m', fail: '< 40 m', owner: 'Mooring engineer' },
    { id: 'C-OF-6', name: 'Deviation from the preferred line heading', stat: 'Absolute deviation from the preferred sector', pass: '≤ 12°', caution: '12–24°', fail: '> 24°', owner: 'Mooring engineer' },
  ];
  const exclusions = [
    { id: 'EX-OF-1', name: 'Anchor or line conflicts with pipeline, cable or structure clearances', detail: 'PTS 60.2405 §9.1 distances (150 / 220 / 100 m or water depth / 150 / 150 / 5 / 5 m by case), plus an accuracy buffer by source', status: 'pending', statusText: 'Adopted for the pilot by client direction. Technical authority to confirm.' },
    { id: 'EX-OF-2', name: 'Ground wire from touchdown crosses an abandoned pipeline below the minimum', detail: 'At least 100 m', status: 'pending', statusText: 'Adopted for the pilot by client direction. Technical authority to confirm.' },
    { id: 'EX-OF-3', name: 'Footprint crosses coral or protected habitat, including a minimum distance', detail: 'Distance from an approved source', status: 'needs-value', statusText: '' },
    { id: 'EX-OF-4', name: 'Footprint inside a 500 m safety zone without permission, or a restricted or navigation area', detail: 'Authority boundary', status: 'needs-value', statusText: '' },
    { id: 'EX-OF-5', name: 'Footprint crosses a geohazard classed as an exclusion', detail: 'Feature plus buffer from the catalogue', status: 'needs-value', statusText: '' },
    { id: 'EX-OF-6', name: 'Footprint outside survey coverage, or on expired data', detail: 'Coverage polygon and validity period. The result is Unknown.', status: 'cited', statusText: 'From IOGP 373-18-1, Table 2' },
  ];
  const suitabilityBands = ['Very high', 'High', 'Moderate', 'Low', 'Very low'];
  // Demonstration 5 × 5 matrix: rows L5 → L1, columns C1 → C5. Not approved, so no risk class is given yet.
  const matrix = {
    likelihood: ['Almost certain', 'Likely', 'Possible', 'Unlikely', 'Rare'],
    consequence: ['Negligible', 'Minor', 'Moderate', 'Major', 'Severe'],
    cells: [
      ['medium', 'high', 'high', 'very-high', 'very-high'],
      ['medium', 'medium', 'high', 'high', 'very-high'],
      ['low', 'medium', 'medium', 'high', 'high'],
      ['low', 'low', 'medium', 'medium', 'high'],
      ['low', 'low', 'low', 'medium', 'medium'],
    ],
  };

  /* ── Marine: the fleet library (synthetic demonstration configurations, not manufacturer specifications) ── */
  const fleet = [
    { id: 'syn-alpha', name: 'SYN Semi-sub Alpha', kind: 'rig', cls: 'Semi-submersible drilling rig', size: '105 × 78 m', draft: '21 m', mooring: 'Spread mooring (seabed anchors)', lines: 8, anchor: 'Drag-embedment anchor' },
    { id: 'syn-bravo', name: 'SYN Moored Drillship Bravo', kind: 'vessel', cls: 'Moored drilling vessel', size: '190 × 36 m', draft: '10 m', mooring: 'Spread mooring (seabed anchors)', lines: 8, anchor: 'Drag-embedment anchor' },
    { id: 'syn-charlie', name: 'SYN Accommodation Charlie', kind: 'vessel', cls: 'Accommodation vessel', size: '95 × 70 m', draft: '18 m', mooring: 'Spread mooring (seabed anchors)', lines: 6, anchor: 'Drag-embedment anchor' },
    { id: 'syn-delta', name: 'SYN Construction Support Delta', kind: 'vessel', cls: 'Construction and support vessel', size: '120 × 25 m', draft: '7 m', mooring: 'Spread mooring (seabed anchors)', lines: 4, anchor: 'Drag-embedment anchor' },
    { id: 'syn-echo', name: 'SYN DP Support Echo', kind: 'vessel', cls: 'Construction and support vessel', size: '110 × 22 m', draft: '7 m', mooring: 'Dynamic positioning (no anchors)', lines: 0, anchor: 'None' },
  ];

  /* ── Marine: plans (each save is a new version) and the anchor spread of the current plan.
     Anchor positions are in the study grid (EPSG:32631, metres). The rig sits at the centre. */
  const plans = [
    { id: 'SCN-OF-002', name: 'Rig move plan', study: 'NS-0002', version: 1, saved: '2026-12-14T16:36:00', by: 'Widad Hafzan', units: 2, runs: 1, current: true },
    { id: 'SCN-OF-001', name: 'Rig move plan', study: 'NS-0002', version: 1, saved: '2026-12-09T22:10:00', by: 'Widad Hafzan', units: 1, runs: 1 },
  ];
  const rigCentre = { e: 385875.0, n: 5888750.0 };
  const anchors = [
    { id: 'A1', fairlead: 'F1', e: 386298.6, n: 5889772.6, length: 1050 },
    { id: 'A2', fairlead: 'F2', e: 387022.7, n: 5889225.4, length: 1200 },
    { id: 'A3', fairlead: 'F3', e: 386884.1, n: 5888332.0, length: 1050 },
    { id: 'A4', fairlead: 'F4', e: 386356.0, n: 5887588.8, length: 1200 },
    { id: 'A5', fairlead: 'F5', e: 385451.4, n: 5887727.4, length: 1050 },
    { id: 'A6', fairlead: 'F6', e: 384727.3, n: 5888274.6, length: 1200 },
    { id: 'A7', fairlead: 'F7', e: 384865.9, n: 5889168.0, length: 1050 },
    { id: 'A8', fairlead: 'F8', e: 385394.0, n: 5889911.2, length: 1200 },
  ];

  /* ── Screening runs. Both are illustrative: the criteria are a draft and mandatory data is missing. */
  const runs = [
    {
      id: 'RUN-OF-69E43A326B', plan: 'SCN-OF-002', planVersion: 1, when: '2026-12-14T16:36:00', by: 'Widad Hafzan', mode: 'Illustrative',
      evidence: '6c6013a8c216', criteria: 'CS-OF-ANCHOR-SEMISUB-DEMO v0.1',
      patterns: [
        { id: 'MP-01', unit: 'SYN Semi-sub Alpha', exclusion: 'unknown', suitability: null, confidence: 'Low', rank: null, risk: null, missing: ['EX-OF-1', 'EX-OF-2', 'EX-OF-6'] },
      ],
      summary: '1 pattern · 0 eligible · 1 unknown', current: true,
    },
    {
      id: 'RUN-OF-2DD85513C7', plan: 'SCN-OF-001', planVersion: 1, when: '2026-12-09T22:36:00', by: 'Widad Hafzan', mode: 'Illustrative',
      evidence: '6c6013a8c216', criteria: 'CS-OF-ANCHOR-SEMISUB-DEMO v0.1',
      created: '2026-12-09T14:36:43', engine: '0.1.0 · 00ba346b8319…a99cbc', manifest: '2f3ab5e558c6…ae694e', seed: '20261027',
      patterns: [
        { id: 'MP-01', unit: 'SYN Semi-sub Alpha', exclusion: 'unknown', suitability: null, confidence: 'Low', rank: null, risk: null, missing: ['EX-OF-1', 'EX-OF-2', 'EX-OF-6'] },
      ],
      summary: '1 pattern · 0 eligible · 1 unknown',
    },
  ];

  /* ── Review: what has to be true before the study can move on, and who reviews it ── */
  const readiness = [
    { name: 'Study area and scenario fixed', detail: 'NS-0002 · EPSG:32631 · default scenario', status: 'valid' },
    { name: 'Exclusion rules evaluated', detail: '6 rules in RUN-OF-2DD85513C7', status: 'valid' },
    { name: 'Mandatory data', detail: 'Pipelines and cables, and structures and wellheads, are missing. So is geotechnical data (conditional)', status: 'missing', link: 'readiness.html' },
    { name: 'Geohazard features checked', detail: '0 of 255 mapped features checked', status: 'partial', link: 'hazards.html' },
    { name: 'Risk criteria approved', detail: 'No approved risk matrix yet, so no risk class is given', status: 'missing', link: 'criteria.html' },
    { name: 'Specialist conditions', detail: 'No discipline reviews recorded yet', status: 'unknown' },
  ];
  const disciplines = [
    { name: 'Geohazards', reviewer: 'Umar Hadhif', status: 'not-started' },
    { name: 'Geotechnical', reviewer: 'Oliver Bennett', status: 'not-started' },
    { name: 'HSE and environment', reviewer: 'Charlotte Hughes', status: 'not-started' },
    { name: 'Marine and mooring', reviewer: 'Najla Rose', status: 'not-started' },
  ];
  // Marine sign-off: the four stages of an anchor plan, three of them recorded from outside the platform
  const marineStages = [
    { name: 'Anchor location suitability', state: 'S0 Draft', note: 'In this platform' },
    { name: 'Anchor engineering verification', state: 'Not recorded yet', note: 'Recorded from outside' },
    { name: 'Mooring analysis', state: 'Not recorded yet', note: 'Recorded from outside' },
    { name: 'Anchor pattern and installation approval', state: 'Not recorded yet', note: 'Granted by the marine coordinator or a designated authority' },
  ];

  /* ── Reports: exports, and when each one becomes available ───────────── */
  const exportsList = [
    { name: 'Working hazard map', detail: 'Composite hazard surface (maximum class), illustrative', format: 'PNG', when: 'ready' },
    { name: 'Explanation and evidence pack', detail: 'Draft screening report: frozen inputs, rules, the six measures, watermark', format: 'HTML', when: 'ready' },
    { name: 'Ranking table', detail: 'Every candidate with its status, band, confidence and flags', format: 'CSV', when: 'ready' },
    { name: 'Gap register', detail: 'Data gaps and what blocks a governed decision, with the study stage', format: 'XLSX', when: 'ready' },
    { name: 'Audit extract', detail: 'Study history: who, role, when and why', format: 'XLSX', when: 'ready' },
    { name: 'Risk screening priority', detail: 'Candidates and hazard register, watermarked', format: 'CSV', when: 'run' },
    { name: 'Hazard register', detail: 'One row per hazard from a risk run', format: 'CSV', when: 'run' },
    { name: 'Exception log', detail: 'Waiver requests and decisions', format: 'XLSX', when: 'run' },
    { name: 'Review records', detail: 'Discipline review decisions and conditions', format: 'XLSX', when: 'run' },
    { name: 'Formal screening report', detail: 'Signed report for the study', format: 'PDF', when: 's5' },
    { name: 'Engineering handover', detail: 'Approved package for engineering verification', format: 'ZIP', when: 's5' },
  ];

  /* ── Study history (newest first). The full log has 126 events; its hash chain is intact. */
  const history = [
    { when: '2026-12-14T16:36:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Ran an illustrative screening', detail: 'RUN-OF-69E43A326B on plan SCN-OF-002 version 1' },
    { when: '2026-12-14T16:31:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Saved a plan', detail: 'SCN-OF-002 version 1, 2 units' },
    { when: '2026-12-14T00:47:49', who: 'Charlotte Hughes', role: 'HSE / environmental reviewer', what: 'Was refused an approval', detail: 'Approving a study for engineering verification needs the engineering approver', tone: 'alert' },
    { when: '2026-12-13T11:09:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Uploaded a survey package', detail: 'PKG-A7A84490 is in quarantine' },
    { when: '2026-12-13T11:05:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Uploaded a survey package', detail: 'PKG-8B444DBE is in quarantine' },
    { when: '2026-12-12T09:40:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Extracted a report', detail: 'DOC-76B5E539, 98 evidence items to verify' },
    { when: '2026-12-12T09:12:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Released a survey package', detail: 'PKG-F5794E6A into the working copy USR-OFF-24ADE6' },
    { when: '2026-12-09T22:36:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Ran an illustrative screening', detail: 'RUN-OF-2DD85513C7 on plan SCN-OF-001 version 1' },
    { when: '2026-12-09T22:10:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Saved a plan', detail: 'SCN-OF-001 version 1, 1 unit' },
    { when: '2026-12-09T10:41:00', who: 'Widad Hafzan', role: 'GIS analyst', what: 'Created the study', detail: 'NS-0002 from the Dudgeon OWF survey data (2013)' },
  ];
  const audit = { events: 126, chain: 'intact' };

  const notifications = [
    { id: 'n1', study: 'NS-0002', when: '2026-12-14T16:36:00', title: 'Screening finished', text: 'RUN-OF-69E43A326B on SCN-OF-002 is ready. It is illustrative.', href: 'screening.html', unread: true },
    { id: 'n2', study: 'NS-0002', when: '2026-12-13T11:09:00', title: '2 uploads are waiting for release', text: 'PKG-8B444DBE and PKG-A7A84490 are in quarantine.', href: 'readiness.html#uploads', unread: true },
    { id: 'n3', study: 'NS-0002', when: '2026-12-12T09:40:00', title: 'Report extracted', text: 'DOC-76B5E539 gave 98 evidence items to verify.', href: 'evidence.html', unread: true },
  ];

  window.SmartGeoRisk = {
    ...(window.SmartGeoRisk || {}),
    DATA: {
      people, lifecycle, atRisk, studies, projects, progress,
      datasets, gate, uploads,
      hazardTypes, hazardCatalogue, layers,
      reports, evidence, evidenceCounts, evidenceGrades,
      criteriaSet, method, criteria, exclusions, suitabilityBands, matrix,
      fleet, plans, rigCentre, anchors, runs,
      readiness, disciplines, marineStages,
      exportsList, history, audit, notifications,
    },
  };
})();
