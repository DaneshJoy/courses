# Course and Session Card Design Implementation Plan (flat-paper, revised)

> **For agentic workers:** Implement the approved design with tests before behavior changes; do not commit, push, merge, or deploy.

**Goal:** Replace the earlier card implementation with the two supplied flat-paper designs (`course-card-flat.html` and `session-card-flat.html`) exactly, across the course portal and the seven course lesson lists: 15px radius, 400×300 cards, noise paper, one accent color, ribbon tabs with concave fillets, curled-corner shadows, and tags.

**Architecture:** `courses/data/centers.json` stays the only source of center IDs/colors. Each portal course card sets `--center` from its first center's color; the card CSS reads that through the single accent variable `--c2`. Session cards use a course-local `--session-accent` from each repository's own `assets/course.css`; they never derive it from centers. The seven course prototypes stay identical except for that accent value.

**Tech Stack:** Existing static HTML, CSS, vanilla JavaScript, JSON, Markdown, Python workspace preview/link scripts.

**Spec:** `course-card-flat.html` and `session-card-flat.html` (Desktop), `TEACHING-PORTAL-STYLE-GUIDE.md` §۵, architecture reference `daneshjoy-platform-architecture-v5.md`.

## Global Constraints

- Center IDs, names, and colors come from `courses/data/centers.json`; do not hardcode center identity in UI.
- One accent variable per card (`--c2`). Accent colors are single flat colors, never gradients.
- 15px card radius; both cards max 480px wide and min 240px tall; 16px fillet radius; 40px ribbon.
- Ribbons and fillets use physical `left`/`right` on purpose (documented exception to the logical-CSS rule).
- Session-card accent is local to each course via `--session-accent`; it is not inferred from or duplicated from center configuration.
- Keep each repository independent; do not copy source content between repositories.
- Preserve existing user changes, including dirty `course.json` files and untracked files.
- Keep fonts/assets local; do not introduce CDN dependencies from the samples.
- Preserve RTL-first semantics, keyboard focus, reduced-motion support, and responsive layout.
- Do not create or modify `course-kit`; it is deferred until Stage 6.
- Do not claim lesson compilation: the current page is a prototype and the sample lessons are not yet compiler-rendered.

## Review Focus

- The course card is one `<a class="course">` with one `.card`; the session card is `li.session` with one `.card`. No nested links.
- Course ribbon sits top-left with the graduation-cap SVG and the primary center's name; it shows only the first center for multi-center courses.
- Session ribbon is mirrored top-right and shows only the localized number; the word «جلسه» lives only in `aria-label`.
- Both ribbons have two concave 16px fillets in exactly the ribbon background color, no shadow, no gradient.
- Course accent comes from the first center's color in `centers.json`; session accent comes from the local `--session-accent`; both stay readable in light and dark.
- Descriptions are single-line in the course card (ellipsis); tags are inset pills pinned to the card bottom.
- A course with no lessons retains its empty state; a course with lessons shows one card per lesson.
- Long titles and summaries, RTL/LTR switching, and reduced-motion behavior (including hover transform) remain usable.

---

### Task 1: Course Portal cards and shared design guidance

**Files:**
- Modify: `courses/assets/portal.css`
- Modify: `courses/assets/portal.js`
- Create/modify: `courses/tests/portal-card-check.mjs`
- Modify: `TEACHING-PORTAL-STYLE-GUIDE.md`
- Modify: `courses/AGENTS.md`
- Modify: `AGENTS.md`

**Interfaces:**
- Consumes: `registry.centers` and each course's `centers`, `title`, `summary`, `tags`, and `url`.
- Produces: `<a class="course" style="--center: …"><div class="card">…` with `.tab` (graduation cap + center name), `.head` (title + 50px icon), `.line`, `.desc`, `.tags`; the single accent variable is `--c2`.

- [x] Add an assert-based check for the exact markup and CSS contract; verify it fails before implementation.
- [x] Replace the old `.course-card`/`.card-body` treatment with the exact flat-paper card, ribbon, fillets, and content order.
- [x] Set `--center` from the first center's `centers.json` color; keep center identity data-driven.
- [x] Add two editable `tags[]` per `course.json` so the inset pills and search have content.
- [x] Document tokens, geometry, ribbon rules, one-accent rule, focus/reduced-motion, and responsive constraints in the style guide; reference it from the Portal/workspace instructions.
- [x] Run the focused check, `python3 workspace-tools/build-registry.py`, and `python3 workspace-tools/check-links.py`.

### Task 2: Course lesson cards, instructions, and two sample lessons

**Files:**
- Modify: `ai-bme-intro/assets/course.css`
- Modify: `ai-bme-intro/assets/course.js`
- Modify: all seven `assets/course.css` and `assets/course.js`
- Create: `courses/tests/session-card-check.mjs`
- Modify: `AGENTS.md` in all seven course repositories

**Interfaces:**
- Consumes: `course.json.lessons[]` with stable `id`, localized `title`, `file`, `format: "markdown"`, and optional localized `summary`.
- Produces: `li.session > .card` with `.num` (number-only ribbon) and `.title`/`.line`/`.desc`; empty state retained. Each course sets its own `--session-accent`.

- [x] Add an assertion for empty and populated lesson lists, localized titles/numbers, and the exact session CSS; verify it fails first.
- [x] Replace the old session card treatment with the mirrored ribbon, fillets, 300px sheet, and single accent.
- [x] Keep the two `ai-bme-intro` sample lessons and their manifest entries.
- [x] Apply the tested CSS/JS to the other six repositories, preserving each local `--session-accent`.
- [x] Update all seven course AGENTS guides with the card contract, per-course accent, tags, and sample-data policy.
- [x] Run the focused check, all seven manifests, CSS/JS parity, and `python3 workspace-tools/check-links.py`.

## Self-review notes

- The sample lessons are added only to `ai-bme-intro`; no other educational content is rewritten.
- Update (2026-12-02): the lesson list still renders the prototype cards, but each `li.session > a.card` now links to the built VitePress page (`lessons/*.html`) when the manifest has a `file`; repos without a build keep an unlinked card. `workspace-tools/preview.py` merges the built pages into the assembled preview.
- Update (2026-12-02): the card tracks and max width are `30rem` (480px) with `min-block-size: 15rem` (240px); the checks, style guide and this note follow that value.
- The earlier badge/stripe/locale-chip card design is discarded; no `.badge`, `.card-body`, or `--badge-color` remains in the card code.
- Course `tags[]` are editable sample metadata, not invented educational content.
