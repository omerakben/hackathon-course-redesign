# SOURCE_CHECK

## Spec sources

### SC-SPEC-001: Five named phases run in order

- Spec: SPEC.md ## Acceptance criteria, bullet 1
- Quote: Running the CLI starts a guided session that walks a student through five named phases in order: persona generation, assumption testing, positioning comparison, campaign drafting, defense prep.


### SC-SPEC-002: Socratic tutor responses

- Spec: SPEC.md ## Acceptance criteria, bullet 2
- Quote: The tutor responds Socratically in every phase: it asks at least one challenging question per student input and refuses to hand over finished answers; reviewer can verify by inspecting transcripts in `state/session-*.json`.


### SC-SPEC-003: Phase progress visible and persisted across restarts

- Spec: SPEC.md ## Acceptance criteria, bullet 3
- Quote: Progress through phases is visible to the student (e.g., "Phase 3 of 5: Positioning comparison") and persisted across CLI restarts via the JSON state file.


### SC-SPEC-004: Strategy brief written at end of phase 5

- Spec: SPEC.md ## Acceptance criteria, bullet 4
- Quote: At the end of phase 5 the CLI writes a `strategy-brief.md` file containing persona summary, tested assumptions, chosen positioning, draft campaign, and defense talking points.


### SC-SPEC-005: Before-after explainer

- Spec: SPEC.md ## Acceptance criteria, bullet 5
- Quote: The repo includes a `before-after.md` document a non-expert can read in under three minutes that contrasts the original assignment with the redesigned AI-assisted version.


### SC-SPEC-006: Faculty kit (5 files)

- Spec: SPEC.md ## Acceptance criteria, bullet 6
- Quote: The repo includes a `faculty/` directory with five files: assignment brief, rubric, AI-use policy, prompt pack, and a one-session AI literacy lesson plan.


### SC-SPEC-007: Judge single-command path

- Spec: SPEC.md ## Acceptance criteria, bullet 7
- Quote: A judge can clone, install dependencies, set the API key, run one command, and reach phase 5 in a single sitting; the README documents this path explicitly.


### SC-SPEC-008: TypeScript on Node.js, packaged as a CLI

- Spec: SPEC.md ## Constraints, bullet 1
- Quote: TypeScript on Node.js, packaged as a CLI; no web UI required for the core deliverable.


### SC-SPEC-009: Claude API preferred, OpenAI fallback, key via env var

- Spec: SPEC.md ## Constraints, bullet 2
- Quote: Use Claude API (preferred, per the user's stack) or OpenAI as a fallback for tutor interactions; API key supplied via environment variable.


### SC-SPEC-010: JSON filesystem state, no DB

- Spec: SPEC.md ## Constraints, bullet 3
- Quote: Simulation state persisted as JSON on the local filesystem; no database, no auth, no hosted backend.

## Reference sources

### SC-REF-NONE-001: Greenfield project, empty repository

- Searched: `glob **/*` against the project root; `ls -la /private/tmp/code-oz-claude-KuYhXQ/`
- Result: 0 files; only `.` and `..` entries in the project root
- Why explicit: greenfield project; no prior code exists to extend or mimic, so module structure, naming, and layering are introduced from scratch in line with the SPEC's TypeScript-on-Node CLI constraint.

## Docs sources

### SC-DOC-001: Anthropic TypeScript SDK (@anthropic-ai/sdk)

- Library: @anthropic-ai/sdk
- URL: https://docs.anthropic.com/en/api/client-sdks
- Section: TypeScript SDK / Messages API (`messages.create`, `model`, `system`, `messages`, `max_tokens`)
- Why: T-005 depends on the SDK's `messages.create` shape and on the `model`, `system`, and `messages` parameters; T-001 pins the SDK version against this surface.


### SC-DOC-002: Node.js fs/promises API

- Library: Node.js (built-in)
- URL: https://nodejs.org/api/fs.html#promises-api
- Section: `fs.promises` — `readFile`, `writeFile`, `mkdir`, `rename`
- Why: T-003 uses `mkdir({ recursive: true })` for the `state/` directory and write-then-rename for atomic JSON saves.


### SC-DOC-003: Node.js readline interface

- Library: Node.js (built-in)
- URL: https://nodejs.org/api/readline.html
- Section: `readline.createInterface`, `Interface.question`, `Interface.close`
- Why: T-007 drives the CLI prompt loop with `readline.createInterface` and `Interface.question`, and shuts the interface cleanly on phase-5 completion.


### SC-DOC-NONE-001: Pure-domain TypeScript with no third-party API surface

- Why explicit: T-002 (types), T-004 (phase catalog literal), T-006 (in-memory orchestrator), and T-008 (markdown string assembly) call only TypeScript built-ins and the Node APIs already covered by SC-DOC-002; there is no further library API surface to verify.


### SC-DOC-NONE-002: Hand-written markdown artifacts

- Why explicit: T-009 (before-after.md), T-010 (faculty/* markdown), and T-011 (README.md) are static prose with no library API surface; review is by the structural and word-count checks declared in each task's Validation bullet.

## Coverage

- T-001 -> SC-SPEC-008, SC-REF-NONE-001, SC-DOC-001
- T-002 -> SC-SPEC-001, SC-REF-NONE-001, SC-DOC-NONE-001
- T-003 -> SC-SPEC-003, SC-SPEC-010, SC-REF-NONE-001, SC-DOC-002
- T-004 -> SC-SPEC-001, SC-REF-NONE-001, SC-DOC-NONE-001
- T-005 -> SC-SPEC-002, SC-SPEC-009, SC-REF-NONE-001, SC-DOC-001
- T-006 -> SC-SPEC-001, SC-SPEC-002, SC-REF-NONE-001, SC-DOC-NONE-001
- T-007 -> SC-SPEC-001, SC-SPEC-003, SC-SPEC-008, SC-REF-NONE-001, SC-DOC-003
- T-008 -> SC-SPEC-004, SC-REF-NONE-001, SC-DOC-NONE-001
- T-009 -> SC-SPEC-005, SC-REF-NONE-001, SC-DOC-NONE-002
- T-010 -> SC-SPEC-006, SC-REF-NONE-001, SC-DOC-NONE-002
- T-011 -> SC-SPEC-007, SC-REF-NONE-001, SC-DOC-NONE-002

## Open questions

- None known at plan time.
