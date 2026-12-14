/* ──────────────────────────────────────────────────────────────────────────
   Login page (prototype)
   Angular: LoginPageComponent with two Reactive Forms and a view signal
     view = signal<'signin' | 'demo' | 'done'>('signin');
     signin = fb.group({ username: ['', Validators.required], password: ['', Validators.required] });
     demo = fb.group({ role: ['geohazards-specialist' as Role] });
       // type Role = 'gis-analyst' | 'geohazards-specialist' | 'marine' | 'operations-manager'
   Sign in → AuthService.signIn(username, password) → router.navigate(['/workspace'])
   Demo    → AuthService.signInDemo(role)           → router.navigate(['/workspace'])
   The seabed relief is SVG + CSS; the glints on it are moved by the code below
   (src/styles.css, "Login: the seabed relief"): nothing to port but markup.

   Prototype only: any username and password sign in, except the password "wrong",
   which shows the error. The signed-in view stands in for the workspace.
   ────────────────────────────────────────────────────────────────────────── */
(() => {
  // Glints: short lights that start one by one, every 1.5 to 2.8 s, each on a relief profile picked at random.
  // A light runs in and its tip stops at a visible spot in the middle of the panel. Its tail catches up into a glowing
  // dot at the tip, the dot blinks three times, then the line shoots out of the dot again, the same way, and runs on
  // and out (3.5 to 4.9 s of travel, 1.3 s stopped). There is always at least one; often two overlap. At most ten exist.
  // Angular: a small directive on <app-seabed-relief>, started in afterNextRender.
  (function glints() {
    const MAX = 10;
    const svg = document.querySelector('svg.relief');
    const first = svg && svg.querySelector('.glint');
    if (!first || !first.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Each profile's points, length along the line, and height at the centre, read once
    const lines = [...svg.querySelectorAll('.profile')].map((el) => {
      const n = el.getAttribute('d').slice(1).trim().split(/\s+/).map(Number);
      const x = [], y = [], len = [0];
      for (let i = 0; i < n.length; i += 2) { x.push(n[i]); y.push(n[i + 1]); }
      for (let i = 1; i < x.length; i++) len.push(len[i - 1] + Math.hypot(x[i] - x[i - 1], y[i] - y[i - 1]));
      return { el, x, y, len, mid: at(x, y, 500), busy: false };
    });
    // A point on a profile is hidden when a nearer profile (later in the SVG) passes above it there
    function seen(l, x) {
      const y = at(l.x, l.y, x);
      for (let k = lines.indexOf(l) + 1; k < lines.length; k++) if (at(lines[k].x, lines[k].y, x) < y - 1) return false;
      return true;
    }
    function at(xs, vs, x) { // value of vs where xs crosses x (xs rises left to right)
      let i = 1;
      while (i < xs.length - 1 && xs[i] < x) i++;
      const t = Math.min(1, Math.max(0, (x - xs[i - 1]) / (xs[i] - xs[i - 1])));
      return vs[i - 1] + (vs[i] - vs[i - 1]) * t;
    }

    const lights = [first];
    // The next light always starts before the current one fades (it is visible for at least 3.5 s),
    // so the panel is never left without a moving light.
    function next() { setTimeout(launch, 1540 + Math.random() * 1260); }
    function launch() {
      let light = lights.find((g) => !g.running);
      if (!light && lights.length < MAX) { light = first.cloneNode(); lights.push(light); }
      if (!light || !run(light)) return setTimeout(launch, 1000);
      next();
    }

    function run(light) {
      const r = svg.getBoundingClientRect();
      if (!r.width || !r.height || document.hidden) return false;
      // The part of the viewBox on screen (preserveAspectRatio slice)
      const s = Math.max(r.width, r.height) / 1000;
      const x0 = 500 - r.width / 2 / s, x1 = 500 + r.width / 2 / s;
      const y0 = 500 - r.height / 2 / s, h = r.height / s;
      // A free profile in the upper 60% of the panel (below that the headline scrim covers it)
      const pool = lines.filter((l) => !l.busy && l.mid > y0 + h * 0.04 && l.mid < y0 + h * 0.6);
      if (!pool.length) return false;
      // Spread evenly over the height of the terrain, not over the profiles (the far ones are close together)
      const lo = Math.min(...pool.map((p) => p.mid)), hi = Math.max(...pool.map((p) => p.mid));
      const want = lo + Math.random() * (hi - lo);
      const l = pool.reduce((best, p) => (Math.abs(p.mid - want) < Math.abs(best.mid - want) ? p : best));
      l.busy = true; light.running = true;

      // In map units along the line: the light is 80 long and crosses the visible part, either way
      const total = l.len[l.len.length - 1];
      const dash = 80;
      let from = at(l.x, l.len, x0) - dash, to = at(l.x, l.len, x1);
      if (Math.random() < 0.5) [from, to] = [to, from];
      light.setAttribute('d', l.el.getAttribute('d'));
      l.el.after(light);                               // nearer profiles keep hiding it
      light.style.strokeDasharray = `${dash} ${total + dash}`;
      light.style.strokeWidth = (2 / s).toFixed(2);    // 2 px on screen
      // Where it stops: a spot in the middle half of the visible width that nearer profiles don't hide
      let sx = null;
      for (let t = 0; t < 8 && sx === null; t++) {
        const x = x0 + (x1 - x0) * (0.25 + Math.random() * 0.5);
        if (seen(l, x)) sx = x;
      }
      if (sx === null) sx = x0 + (x1 - x0) * 0.5;
      // Along the line: the spot, the light's start with its tip on the spot (arriving), and with its tail on the
      // spot (leaving). Going towards higher lengths the tip is the dash's far end; the other way, its near end.
      const fwd = to > from, spot = at(l.x, l.len, sx);
      const arrive = fwd ? spot - dash : spot, leave = fwd ? spot : spot - dash;

      // The dot it turns into there (one per light). It sits on top of the terrain: the spot is always a visible one,
      // and a nearer profile's fill would otherwise clip the bottom of the dot.
      if (!light.dot) {
        light.dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        light.dot.setAttribute('class', 'glint-dot');
      }
      const dot = light.dot;
      svg.appendChild(dot);
      const sy = at(l.x, l.y, sx);
      dot.setAttribute('cx', sx.toFixed(1));
      dot.setAttribute('cy', sy.toFixed(1));
      dot.setAttribute('r', (4 / s).toFixed(2));       // 4 px on screen
      // It draws into the dot, and grows back out of it, by scaling around the spot (every browser animates a scale;
      // Safari doesn't animate the dash length)
      light.style.transformBox = 'view-box';
      light.style.transformOrigin = `${sx.toFixed(1)}px ${sy.toFixed(1)}px`;

      // Timing: travel at the same speed as before; stopped, 0.22 s to draw into the dot, 0.9 s of blinking,
      // 0.22 s to stretch back into the line
      const travel = 3500 + Math.random() * 1350, morph = 220, blink = 900;
      const run1 = Math.abs(arrive - from), run2 = Math.abs(to - leave);
      const d1 = travel * run1 / (run1 + run2), d2 = travel - d1;
      const ms = travel + 2 * morph + blink;
      const a = d1 / ms, a2 = (d1 + morph) / ms, b2 = (d1 + morph + blink) / ms, b = (d1 + 2 * morph + blink) / ms;
      const flip = a2 + 0.2 / ms;                      // while it is a dot (the line hidden), move it to the leaving side
      light.animate([
        { offset: 0, strokeDashoffset: -from, easing: 'cubic-bezier(0.3, 0, 0.35, 1)' },          // runs in, slows down
        { offset: a, strokeDashoffset: -arrive },                                                  // tip on the spot
        { offset: a2, strokeDashoffset: -arrive },
        { offset: flip, strokeDashoffset: -leave },                                                // tail on the spot
        { offset: b, strokeDashoffset: -leave, easing: 'cubic-bezier(0.6, 0, 0.75, 1)' },         // runs out
        { offset: 1, strokeDashoffset: -to },
      ], { duration: ms });
      light.animate([
        { offset: 0, transform: 'scale(1)' },
        { offset: a, transform: 'scale(1)', easing: 'ease-in' },                                   // tail catches up
        { offset: a2, transform: 'scale(0.04)' },
        { offset: b2, transform: 'scale(0.04)', easing: 'ease-out' },                              // shoots out of the dot
        { offset: b, transform: 'scale(1)' },
        { offset: 1, transform: 'scale(1)' },
      ], { duration: ms });
      const fadeIn = Math.min(400, d1 / 2) / ms, fadeOut = 1 - Math.min(400, d2 / 2) / ms;
      light.animate([
        { offset: 0, opacity: 0 }, { offset: fadeIn, opacity: 1 }, { offset: a, opacity: 1 },
        { offset: a2, opacity: 0 }, { offset: b2, opacity: 0 },                          // the dot stands in for it
        { offset: b, opacity: 1 }, { offset: fadeOut, opacity: 1 }, { offset: 1, opacity: 0 },
      ], { duration: ms });
      const q = blink / ms / 6;
      dot.animate([
        { offset: 0, opacity: 0, transform: 'scale(0)' },
        { offset: a, opacity: 1, transform: 'scale(0)', easing: 'cubic-bezier(0.3, 1.4, 0.6, 1)' },  // pops up
        { offset: a2, opacity: 1, transform: 'scale(1)' },
        { offset: a2 + q, opacity: 0.15 }, { offset: a2 + 2 * q, opacity: 1 },          // three blinks
        { offset: a2 + 3 * q, opacity: 0.15 }, { offset: a2 + 4 * q, opacity: 1 },
        { offset: a2 + 5 * q, opacity: 0.15 },
        { offset: b2, opacity: 1, transform: 'scale(1)', easing: 'ease-in' },
        { offset: b, opacity: 1, transform: 'scale(0)' },
        { offset: 1, opacity: 0, transform: 'scale(0)' },
      ], { duration: ms }).onfinish = () => { l.busy = false; light.running = false; };
      return true;
    }

    setTimeout(launch, 1400);                          // the first one, after the profiles have appeared
  })();

  const LABELS = SmartGeoRisk.ROLE_LABEL;
  const views = Object.fromEntries([...document.querySelectorAll('[data-view]')].map((el) => [el.dataset.view, el]));

  function show(name) {
    Object.entries(views).forEach(([key, el]) => { el.hidden = key !== name; });
    // Move focus to the new view's heading, so keyboard and screen-reader users land on it
    views[name].querySelector('[data-view-heading]')?.focus();
  }

  /* ── Sign in ─────────────────────────────────────────────────────────── */
  const form = document.querySelector('[data-signin-form]');
  const fields = { username: form.elements.username, password: form.elements.password };
  const formError = form.querySelector('[data-form-error]');
  const submitBtn = form.querySelector('[data-submit]');
  const caps = form.querySelector('[data-caps]');
  let touched = false;

  const MESSAGES = { username: 'Enter your username.', password: 'Enter your password.' };
  const invalid = (name) => !fields[name].value.trim();

  function showFieldError(name, on) {
    const el = form.querySelector(`[data-error="${name}"]`);
    fields[name].setAttribute('aria-invalid', String(on));
    el.querySelector('[data-error-text]').textContent = MESSAGES[name];
    el.classList.toggle('hidden', !on);
    el.classList.toggle('flex', on);
  }
  function showFormError(on) {
    formError.classList.toggle('hidden', !on);
    formError.classList.toggle('flex', on);
  }
  function setBusy(button, busy, label) {
    button.disabled = busy;
    button.querySelector('[data-spinner]').classList.toggle('hidden', !busy);
    if (label) button.querySelector('span[data-submit-label], span[data-demo-label]').textContent = label;
  }

  // Errors show once a field has been left empty after typing (or on submit), then update as you type
  Object.keys(fields).forEach((name) => {
    fields[name].addEventListener('input', () => {
      if (touched) showFieldError(name, invalid(name));
      showFormError(false);
    });
  });

  // Returning user (this browser session): prefill the username
  const previous = SmartGeoRisk.session.get();
  if (previous && !previous.demo && previous.user) fields.username.value = previous.user;

  // Caps Lock warning on the password field
  const checkCaps = (e) => {
    const on = e.getModifierState?.('CapsLock') ?? false;
    caps.classList.toggle('hidden', !on);
    caps.classList.toggle('flex', on);
  };
  fields.password.addEventListener('keydown', checkCaps);
  fields.password.addEventListener('keyup', checkCaps);
  fields.password.addEventListener('blur', () => { caps.classList.add('hidden'); caps.classList.remove('flex'); });

  // Show / hide the password
  const reveal = form.querySelector('[data-reveal]');
  reveal.addEventListener('click', () => {
    const showing = fields.password.type === 'text';
    fields.password.type = showing ? 'password' : 'text';
    const label = showing ? 'Show password' : 'Hide password';
    reveal.setAttribute('aria-pressed', String(!showing));
    reveal.setAttribute('aria-label', label);
    reveal.dataset.tip = label;
    reveal.querySelector('[data-icon-show]').classList.toggle('hidden', !showing);
    reveal.querySelector('[data-icon-hide]').classList.toggle('hidden', showing);
    fields.password.focus();
  });

  // Forgot password: accounts are managed by the organisation's administrator
  const forgot = form.querySelector('[data-forgot]');
  const forgotNote = form.querySelector('[data-forgot-note]');
  forgot.addEventListener('click', () => {
    const open = forgot.getAttribute('aria-expanded') !== 'true';
    forgot.setAttribute('aria-expanded', String(open));
    forgotNote.classList.toggle('hidden', !open);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    touched = true;
    showFormError(false);
    const bad = Object.keys(fields).filter(invalid);
    Object.keys(fields).forEach((name) => showFieldError(name, bad.includes(name)));
    if (bad.length) { fields[bad[0]].focus(); return; }

    const user = fields.username.value.trim();
    setBusy(submitBtn, true, 'Signing in…');
    setTimeout(() => {
      setBusy(submitBtn, false, 'Sign in');
      if (fields.password.value.trim().toLowerCase() === 'wrong') {
        showFormError(true);
        fields.password.value = '';
        fields.password.focus();
        return;
      }
      SmartGeoRisk.session.set({ user, demo: false });
      done(`Welcome, ${user}.`);
    }, 900);
  });

  /* ── Demo ────────────────────────────────────────────────────────────── */
  const demoForm = document.querySelector('[data-demo-form]');
  const demoBtn = demoForm.querySelector('[data-demo-submit]');
  const role = () => demoForm.elements.role.value;
  const demoLabel = () => `Enter as ${LABELS[role()]}`;

  document.querySelector('[data-open-demo]').addEventListener('click', () => show('demo'));
  document.querySelector('[data-back]').addEventListener('click', () => { show('signin'); fields.username.focus(); });
  demoForm.addEventListener('change', () => { demoForm.querySelector('[data-demo-label]').textContent = demoLabel(); });

  demoForm.addEventListener('submit', (e) => {
    e.preventDefault();
    setBusy(demoBtn, true, 'Entering…');
    setTimeout(() => {
      setBusy(demoBtn, false, demoLabel());
      SmartGeoRisk.session.set({ role: role(), demo: true });
      done(`You’re in the demo as ${LABELS[role()]}.`);
    }, 700);
  });

  /* ── Signed in ───────────────────────────────────────────────────────── */
  function done(text) {
    views.done.querySelector('[data-done-text]').textContent = text;
    show('done');
  }
  document.querySelector('[data-signout]').addEventListener('click', () => {
    SmartGeoRisk.session.clear();
    form.reset();
    touched = false;
    Object.keys(fields).forEach((name) => showFieldError(name, false));
    showFormError(false);
    show('signin');
    fields.username.focus();
  });
})();
