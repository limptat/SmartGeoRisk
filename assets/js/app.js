/* ──────────────────────────────────────────────────────────────────────────
   Smart GeoRisk shared runtime (prototype)

   Angular mapping
     session     → SessionService (auth guard + current user)
     ROLE_LABEL  → the Role type and its labels
   The app header, menus and toasts join this file when the first app page is built.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  const KEY = 'sgr.session';

  // The four seats Smart GeoRisk is built for (ASH product portfolio, December 2026).
  const ROLE_LABEL = {
    'gis-analyst': 'GIS analyst',
    'geohazards-specialist': 'Geohazards specialist',
    'marine': 'Marine captain / engineer',
    'operations-manager': 'Operations manager',
  };

  /* ── Session ─────────────────────────────────────────────────────────────
     Kept for this browser session (sessionStorage): who signed in, and whether it is the demo.
     { user: 'a.rahman', name: 'A. Rahman', demo: false }  or  { role: 'geohazards-specialist', demo: true } */
  const session = {
    get() { try { return JSON.parse(sessionStorage.getItem(KEY)); } catch { return null; } },
    set(value) { try { sessionStorage.setItem(KEY, JSON.stringify(value)); } catch {} },
    clear() { try { sessionStorage.removeItem(KEY); } catch {} },
  };

  window.SmartGeoRisk = { ...(window.SmartGeoRisk || {}), ROLE_LABEL, session };
})();
