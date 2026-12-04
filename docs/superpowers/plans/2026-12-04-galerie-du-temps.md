# Galerie du temps Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the era-switching rotunda with a fixed chronological gallery where each painting carries its year's style, a clickable time trail and a first-visit guide.

**Architecture:** Pure layout/movement maths in `Rotonde3D/gallery.js` (tested), era styling in `lib/era.js` (`eraScope`, `frameStyle`), three.js scene in `scene.js` (`makeGallery`) and `Rotonde3D.jsx` (component kept at same path to limit churn). Global theme switching is removed; era styles are scoped to elements via `data-era` + CSS vars.

**Tech Stack:** React 19, three.js r187, Vitest.

**Spec:** docs/superpowers/specs/2026-12-04-galerie-du-temps-design.md

## Global Constraints

- No new browser storage key, no third-party request; `musee.era` removed everywhere (code, Traceurs, rendu.md/PDF).
- `#/fiche/<id>` and `?parcours=` keep opening the painting; `musee:visit` still dispatched by ExhibitPanel.
- No shadow maps; instanced repeats; adaptive pixel ratio kept.
- Reduced motion: camera jumps instead of gliding.
- Text contrast AA (era tokens already tested in `contrast.test.js`).

## Review Focus

- Painting count odd/even and 1 or 0 exhibits: layout must not produce NaN or overlap → test in Task 2.
- A `#/fiche/secret-id` (Salon VIP) link: not in gallery → panel opens without camera lock (no crash) → manual check Task 4.
- Walking past both ends of the corridor → clamped → test in Task 2.
- Old visitors with `musee.era` in localStorage → removed at boot → Task 1.
- Keyboard-only user: time trail buttons focusable, opening a painting moves focus to panel title → manual check Task 4.

---

### Task 1: Scoped era styling, remove global time machine

**Files:** Modify `client/src/lib/era.js`, `client/src/lib/era.test.js`, `client/src/main.jsx`, `client/src/components/Layout.jsx`, `client/src/lib/privacyStorage.js`, `client/src/pages/legal/Traceurs.jsx`, `client/src/components/PrivacyLab.jsx`, `client/src/pages/Frise.jsx`, `client/src/pages/MesDonnees.jsx`, `client/src/pages/Hall.jsx`; Delete `client/src/components/TimeMachine.jsx`.

**Interfaces — Produces:**
- `eraScope(year: number) => { 'data-era': string, style: Record<string,string> }` (CSS custom properties `--paper … --f-type`, same mapping as old `applyEra`).
- `frameStyle(year) => { color: string, metalness: number, roughness: number, sepia: number }` — sepia > 0 only for year < 2016.

- [ ] Test: `eraScope(2006)['data-era'] === '2006'`, `eraScope(2046).style['--paper'] === ERAS[4].paper`, `eraScope(2031)['data-era'] === '2026'`; `frameStyle(2008).sepia > 0`, `frameStyle(2030).sepia === 0`, `frameStyle(2040).metalness >= .8`.
- [ ] Run vitest → FAIL. Implement. Remove `applyEra/getEraYear/setEraYear/ERA_KEY`; boot: `try { localStorage.removeItem('musee.era') } catch {}`.
- [ ] Remove `'era'` from `KEYS`, Traceurs row; PrivacyLab periods use local state + `eraScope` on its panel; Frise cards get `{...eraScope(e.year)}`; Hall/MesDonnees drop `setEraYear`.
- [ ] Vitest + build green → commit.

### Task 2: Gallery maths

**Files:** Create `client/src/components/Rotonde3D/gallery.js`, `gallery.test.js`; Delete `roam.js`, `roam.test.js` (replaced).

**Interfaces — Produces:**
- `GALLERY = { width: 6.4, spacing: 2.4, start: 3, eye: 1.65, speed: 2.8, wallX: 3.2 }`; corridor runs from z=0 (entrance, 2006) towards −z (2046).
- `galleryLayout(exhibits) => Array<{ exhibit, x, z, side: -1|1 }>`: public pieces sorted by year (stable), alternating left (−1) / right (+1); piece i at `z = -(start + floor(i/2)*spacing + (i%2)*spacing/2)`, `x = side*wallX`.
- `galleryLength(n) => number` (end wall z magnitude = start + ceil(n/2)*spacing + 3).
- `clampToGallery(p, length) => {x,z}`: |x| ≤ wallX−0.9, z ∈ [−length+1, 1.5].
- `stepPlayer(pos, yaw, input, dt, length)` (same convention as before: yaw 0 = towards −z).
- `lockPose(center, side, height, fovDeg, fill)` → `{ pos, look }`: camera at `x = center.x - side*d`.
- `yearAt(z, layout) => number|null`: year of the piece with nearest z.

- [ ] Tests: 3 pieces → sides [−1,1,−1], z strictly decreasing, secret excluded; 0 pieces → []; clamp beyond both ends and walls; stepPlayer forward from yaw 0 decreases z; lockPose side +1 puts camera at smaller x; yearAt picks nearest.
- [ ] FAIL → implement → PASS → commit.

### Task 3: Gallery architecture + era paintings

**Files:** Modify `client/src/components/Rotonde3D/scene.js`, `scene.test.js`.

**Interfaces — Produces:** `makeGallery(length) => Group` (floor, two walls, instanced pilasters every `spacing`, skylight opening, decade floor markers 2010/2020/2030/2040 positioned at the z of the first piece of that decade — passed in as `markers: Array<{year, z}>`), signature `makeGallery(length, markers)`; `decadeMarkers(layout) => Array<{year, z}>`. Remove `SKIES/skyOf/piecesFor/makeHall`.

- [ ] Test `decadeMarkers` (first piece ≥ each decade; none for decades without pieces). FAIL → implement → PASS.
- [ ] Commit.

### Task 4: Component, time trail, first-visit guide

**Files:** Modify `Rotonde3D.jsx`, `rotonde.css`, `ExhibitPanel.jsx` (wrap in `eraScope(exhibit.year)`), `Hall.jsx` (single primary CTA; guide card on enter).

- Frames from `galleryLayout`, styled by `frameStyle`; plaque drawn in era colours/fonts; sepia drawn via canvas filter for year < 2016.
- Trail: `<nav aria-label="Frise du temps">` with decade labels and one button per piece; `aria-current` on nearest piece (`yearAt` each 250 ms); click → `approach` glide (or jump if reduced motion) then open.
- Guide: overlay card « Bienvenue dans la galerie du temps » 3 steps + « C'est parti » (React state only).
- [ ] Manual check in Chrome: walk, click painting, trail jump, `#/fiche/base-lunaire-2041`, `?parcours=` next step, Chrono reaction, fps ≥ 25 on this machine. Vitest + build green → commit.

### Task 5: Docs + deploy

- [ ] `docs/conforme/rendu.md`: drop `musee.era`; regenerate `conformite-TryCatch.pdf` (≤ 4 pages).
- [ ] Full tests, build, `./deploy.sh team4`, live smoke test, push.
