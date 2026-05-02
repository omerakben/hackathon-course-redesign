# SPEC

## Goals

- Ship a demo-ready CLI prototype that redesigns one Intro to Marketing assignment as an AI-assisted brand strategy simulation for the Elon University AI Summit hackathon.
- Show judges a specific named course (Intro to Marketing → Brand Strategy in an AI World), one fully redesigned assignment, a before/after a non-expert can follow, and an honest faculty adoption plan.
- Demonstrate the Socratic AI tutor pattern: the tutor challenges assumptions and guides reasoning rather than producing finished answers.

## Users

- Hackathon judges who want to see a working prototype, judge the pedagogy, and evaluate adoption realism in a short demo window.
- Marketing students who run through the 5-phase simulation and come out with a strategy brief they can defend live.
- Marketing faculty who decide whether to adopt the assignment and need a brief, rubric, AI-use policy, prompt pack, and one-session AI literacy plan.

## Constraints

- TypeScript on Node.js, packaged as a CLI; no web UI required for the core deliverable.
- Use Claude API (preferred, per the user's stack) or OpenAI as a fallback for tutor interactions; API key supplied via environment variable.
- Simulation state persisted as JSON on the local filesystem; no database, no auth, no hosted backend.
- Total build budget under two hours from scaffold to demo-ready, with no external services beyond the LLM provider.
- Faculty-facing artifacts (assignment brief, rubric, AI-use policy, prompt pack, AI literacy session plan) ship as static markdown bundled with the repo.

## Acceptance criteria

- Running the CLI starts a guided session that walks a student through five named phases in order: persona generation, assumption testing, positioning comparison, campaign drafting, defense prep.
- The tutor responds Socratically in every phase: it asks at least one challenging question per student input and refuses to hand over finished answers; reviewer can verify by inspecting transcripts in `state/session-*.json`.
- Progress through phases is visible to the student (e.g., "Phase 3 of 5: Positioning comparison") and persisted across CLI restarts via the JSON state file.
- At the end of phase 5 the CLI writes a `strategy-brief.md` file containing persona summary, tested assumptions, chosen positioning, draft campaign, and defense talking points.
- The repo includes a `before-after.md` document a non-expert can read in under three minutes that contrasts the original assignment with the redesigned AI-assisted version.
- The repo includes a `faculty/` directory with five files: assignment brief, rubric, AI-use policy, prompt pack, and a one-session AI literacy lesson plan.
- A judge can clone, install dependencies, set the API key, run one command, and reach phase 5 in a single sitting; the README documents this path explicitly.

## Open questions

- Should the simulated brand be fixed (a built-in scenario the student inherits) or student-supplied at session start? Default assumption: student supplies a brand or picks from 2–3 prebuilt scenarios on first run.
- Claude vs OpenAI as the default provider for the demo? Default assumption: Claude (Sonnet 4.6 for cost and latency in a live demo); OpenAI path documented but not wired unless time permits.

## Explicit non-goals

- No multi-user accounts, authentication, classroom rostering, or LMS integration.
- No grading automation; the rubric is a faculty artifact, not enforced by the tutor.
- No coverage of the full Brand Strategy in an AI World course; only the one redesigned assignment is in scope.
- No production hardening (rate limiting, retries beyond basic, observability, deployment); this is a hackathon prototype.
- No persistence beyond local JSON files; sessions do not sync across machines.
