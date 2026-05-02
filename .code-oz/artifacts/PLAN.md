# PLAN

## Goals

- Ship a TypeScript CLI that runs the 5-phase Socratic brand-strategy simulation end to end on Node.js, persisting session state as JSON on disk.
- Bundle the faculty adoption kit (assignment brief, rubric, AI-use policy, prompt pack, AI literacy session) and the before/after explainer alongside the runtime.
- Document a single-command path from clone to phase 5 so a hackathon judge can verify acceptance criteria in one sitting.

## Tasks

### T-001: Scaffold TypeScript CLI project (package.json, tsconfig, env template)

- Files: package.json (modified), tsconfig.json (modified), .gitignore (modified), .env.example (modified)
- Validation: `npm install --no-audit --no-fund --ignore-scripts`
- Risk: pinning a stale `@anthropic-ai/sdk` version forces a rewrite when T-005 lands; mitigated by pinning to the version current with the cached SDK docs.
- Hypotheses: none
- Sources: SC-SPEC-008, SC-REF-NONE-001, SC-DOC-001

### T-002: Define core domain types (Session, Phase, TutorTurn, BriefSections)

- Files: src/types.ts (modified)
- Validation: `npx --yes tsc --noEmit -p tsconfig.json`
- Risk: type churn ripples into T-003 through T-008 if Session shape changes after consumers exist; mitigated by fixing the union of phase ids to the SPEC's five names before any consumer is written.
- Hypotheses: none
- Sources: SC-SPEC-001, SC-REF-NONE-001, SC-DOC-NONE-001

### T-003: Implement JSON state persistence with atomic write-then-rename

- Files: src/state.ts (modified), tests/state.test.ts (modified)
- Validation: `npx --yes vitest run tests/state.test.ts`
- Risk: a partial write corrupts a session file mid-phase; mitigated by writing to `state/session-*.json.tmp` and renaming on success.
- Hypotheses: H-002
- Sources: SC-SPEC-003, SC-SPEC-010, SC-REF-NONE-001, SC-DOC-002

### T-004: Author the 5-phase catalog (id, title, goal, system prompt per phase)

- Files: src/phases.ts (modified), tests/phases.test.ts (modified)
- Validation: `npx --yes vitest run tests/phases.test.ts`
- Risk: phase order or naming drifts from the SPEC's exact list ("persona generation, assumption testing, positioning comparison, campaign drafting, defense prep"); mitigated by a test that asserts the array equals the SPEC list verbatim.
- Hypotheses: none
- Sources: SC-SPEC-001, SC-REF-NONE-001, SC-DOC-NONE-001

### T-005: Build the Socratic tutor client (Claude SDK wrapper with Socratic system prompt)

- Files: src/tutor.ts (modified), tests/tutor.test.ts (modified)
- Validation: `npx --yes vitest run tests/tutor.test.ts`
- Risk: the system prompt fails to enforce "ask challenging questions, never hand over finished answers" under adversarial student input; mitigated by transcript-shape unit tests with a stubbed client and a refusal regex check.
- Hypotheses: H-001, H-003
- Sources: SC-SPEC-002, SC-SPEC-009, SC-REF-NONE-001, SC-DOC-001

### T-006: Implement the per-phase runner (orchestrates state + tutor + advance criteria)

- Files: src/runner.ts (modified), tests/runner.test.ts (modified)
- Validation: `npx --yes vitest run tests/runner.test.ts`
- Risk: coupling I/O concerns into the runner makes the loop hard to test; mitigated by injecting tutor and prompt callbacks rather than calling readline directly.
- Hypotheses: none
- Sources: SC-SPEC-001, SC-SPEC-002, SC-REF-NONE-001, SC-DOC-NONE-001

### T-007: Wire the CLI entry point (readline I/O, "Phase N of 5: ..." progress, resume on restart)

- Files: src/cli.ts (modified), tests/cli.test.ts (modified)
- Validation: `npx --yes vitest run tests/cli.test.ts`
- Risk: readline behavior under piped stdin diverges between local Node and CI; mitigated by spawning the CLI as a child process in the test with explicit stdin/stdout pipes and a stubbed tutor.
- Hypotheses: none
- Sources: SC-SPEC-001, SC-SPEC-003, SC-SPEC-008, SC-REF-NONE-001, SC-DOC-003

### T-008: Generate strategy-brief.md at end of phase 5 (persona, assumptions, positioning, campaign, defense)

- Files: src/brief.ts (modified), tests/brief.test.ts (modified)
- Validation: `npx --yes vitest run tests/brief.test.ts`
- Risk: the brief omits one of the five required sections from SPEC AC-4; mitigated by a structural assertion in the test that each section heading is present.
- Hypotheses: none
- Sources: SC-SPEC-004, SC-REF-NONE-001, SC-DOC-NONE-001

### T-009: Write before-after.md (under 3 minutes; original vs. AI-assisted assignment)

- Files: before-after.md (modified)
- Validation: `node -e "const w=require('fs').readFileSync('before-after.md','utf8').split(/\s+/).filter(Boolean).length; if (w < 200 || w > 650) { console.error('words=' + w); process.exit(1); }"`
- Risk: word budget hits the cap but the contrast reads as filler; mitigated by a fixed three-section layout (original assignment, redesigned assignment, what changed and why).
- Hypotheses: H-004
- Sources: SC-SPEC-005, SC-REF-NONE-001, SC-DOC-NONE-002

### T-010: Author the faculty kit (5 markdown files in faculty/)

- Files: faculty/assignment-brief.md (modified), faculty/rubric.md (modified), faculty/ai-use-policy.md (modified), faculty/prompt-pack.md (modified), faculty/ai-literacy-session.md (modified)
- Validation: `test -f faculty/assignment-brief.md -a -f faculty/rubric.md -a -f faculty/ai-use-policy.md -a -f faculty/prompt-pack.md -a -f faculty/ai-literacy-session.md`
- Risk: files exist but read as filler that no faculty member would adopt; mitigated by making each artifact name a verifiable adoption decision (rubric criteria, AI-use policy lines, prompt pack examples, lesson learning outcomes).
- Hypotheses: none
- Sources: SC-SPEC-006, SC-REF-NONE-001, SC-DOC-NONE-002

### T-011: Write README with the single-command judge path (clone, install, set key, run, reach phase 5)

- Files: README.md (modified)
- Validation: `grep -q ANTHROPIC_API_KEY README.md && grep -q "npm install" README.md && grep -q "npm start" README.md`
- Risk: instructions skip the API-key export and the judge stalls before phase 1; mitigated by a numbered runbook and an explicit `cp .env.example .env` line.
- Hypotheses: H-005
- Sources: SC-SPEC-007, SC-REF-NONE-001, SC-DOC-NONE-002

## Sources

- SC-SPEC-001 through SC-SPEC-010 cover all seven SPEC.md acceptance criteria and the three load-bearing constraints (TypeScript on Node CLI, Claude/OpenAI via env var, JSON filesystem state).
- SC-REF-NONE-001 records the empty-repo state at PLAN time; no prior code exists to extend or mimic.
- SC-DOC-001 cites the Anthropic TypeScript SDK; SC-DOC-002 and SC-DOC-003 cite Node.js fs/promises and readline; SC-DOC-NONE-001 and SC-DOC-NONE-002 cover code paths and prose artifacts with no third-party API surface.

## Out of scope

- LMS integration, classroom rostering, multi-user authentication (per SPEC non-goal 1).
- Automatic grading or rubric enforcement by the tutor (per SPEC non-goal 2).
- Coverage of any course unit beyond the one redesigned assignment (per SPEC non-goal 3).
- Production hardening: rate limiting, retries beyond simple per-call backoff, observability, deployment (per SPEC non-goal 4).
- Cross-machine session sync; sessions live in `state/` on the local disk (per SPEC non-goal 5).
- Wiring the OpenAI fallback path. T-005 ships Claude only; the OpenAI path is documented in README (T-011) but only wired if T-005 finishes ahead of budget.

## Open questions

- Brand selection at session start: built-in fixed scenario, student-supplied, or pick-one-of-three? PLAN defaults to "pick one of three prebuilt scenarios on first run" so the demo is reproducible without student-side prep, matching the SPEC's stated default assumption.
- Demo provider: SPEC default is Claude (Sonnet 4.6 for cost and latency in a live demo). T-005 ships Claude; the OpenAI fallback is documented in README only.
