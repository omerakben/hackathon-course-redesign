# Brand Strategy in an AI World — Socratic studio

A working CLI prototype that redesigns one Intro to Marketing assignment as an AI-assisted brand-strategy simulation. Built for the Elon University AI Summit hackathon.

A student runs a 5-phase Socratic studio with a Claude-powered tutor (Professor Halsey), commits to a strategy, and walks away with a defendable brief. Faculty get a complete adoption kit: assignment, rubric, AI-use policy, prompt pack, and a one-session lesson plan.

## What you'll see in 5 minutes

1. The CLI walks the student through 5 phases in order: persona, assumptions, positioning, campaign, defense.
2. The tutor refuses to produce finished answers. Every reply ends with a challenge question.
3. Every turn is saved to JSON in `state/`. Sessions resume across restarts.
4. At the end of phase 5 the CLI writes `strategy-brief.md` — a synthesis of the student's own decisions.
5. The faculty kit lives in `faculty/` and is ready to hand to a marketing professor.

The before/after for a non-expert judge is in [`before-after.md`](./before-after.md).

## Quickstart (clone to demo)

Prereqs: Node.js 20 or newer. An Anthropic API key.

```bash
git clone https://github.com/omerakben/hackathon-course-redesign.git
cd hackathon-course-redesign
npm install
export ANTHROPIC_API_KEY=sk-ant-...
npx tsx src/index.ts
```

That's the whole runbook. The CLI prints `Phase N of 5: ...` headers, asks for your input at the `You:` prompt, and ends with a brief.

To pick the model explicitly (default is `claude-sonnet-4-6`, chosen for live-demo speed and cost):

```bash
export ANTHROPIC_MODEL=claude-sonnet-4-6
```

To copy the env template instead of exporting:

```bash
cp .env.example .env
# then edit .env with your real key, and source it before running:
set -a; source .env; set +a
npx tsx src/index.ts
```

## Slash commands inside the CLI

- `/help` — show all commands.
- `/phase` — show current phase and progress.
- `/note <text>` — drop a private student note in the current phase log (graded as engagement).
- `/advance` — mark the current phase complete and move to the next. On phase 5, this writes `strategy-brief.md`.
- `/brief` — force-regenerate the brief from the current state.
- `/quit` — save and exit. Resume by running the CLI again and picking the session from the menu.

## What the tutor will and will not do

The tutor (Professor Halsey, claude-sonnet-4-6) is built to:

- Ask challenging questions in every reply.
- Refuse to produce finished personas, positioning statements, or campaign copy.
- Push back when the student asks for "the answer."

The tutor is **not** built to grade, validate, or hand over a polished brief. That is by design — the assignment is the reasoning, not the artifact.

## Repo map

```
.
├── src/                        # TypeScript source for the CLI
│   ├── index.ts                # entry point and readline loop
│   ├── tutor.ts                # Claude SDK wrapper with Socratic system prompt
│   ├── phases.ts               # 5-phase catalog and built-in scenarios
│   ├── state.ts                # atomic JSON state persistence
│   ├── brief-generator.ts      # writes strategy-brief.md at end of phase 5
│   └── types.ts                # shared types
├── faculty/                    # adoption kit for marketing faculty
│   ├── assignment-brief.md
│   ├── rubric.md
│   ├── ai-use-policy.md
│   ├── prompt-pack.md
│   └── ai-literacy-session-plan.md
├── before-after.md             # 3-minute contrast for judges
├── package.json
├── tsconfig.json
├── .env.example
└── README.md                   # this file
```

State files (`state/session-*.json`) and the generated `strategy-brief.md` are gitignored.

## Development

```bash
npm run typecheck    # tsc --noEmit
npm start            # tsx src/index.ts
```

There are no automated tests in the prototype — the demo path is the test. If you want to validate the SPEC acceptance criteria by hand:

- AC-1 (5 phases): start a session, hit `/phase` after each `/advance`, see Phase 1 → Phase 5.
- AC-2 (Socratic): inspect any `state/session-*.json` and confirm tutor turns end in a question.
- AC-3 (resume): `/quit` mid-phase, re-run the CLI, pick the session from the menu, confirm it resumes.
- AC-4 (brief): `/advance` through phase 5; confirm `strategy-brief.md` is written with all 5 sections.
- AC-5 (before/after): read `before-after.md` in 3 minutes.
- AC-6 (faculty kit): list `faculty/`, see 5 markdown files.
- AC-7 (single-command demo): the Quickstart above is the path.

## Constraints honored

- TypeScript on Node.js, no web UI.
- Claude API only (no OpenAI fallback wired; documented as future work).
- JSON state on disk, no database.
- No auth, no rostering, no LMS integration.
- No production hardening — this is a hackathon prototype.

## License

Hackathon prototype. Use it, fork it, redesign your own course unit. No warranty.
