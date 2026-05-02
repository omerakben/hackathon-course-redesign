# Brand Strategy Tutor

A CLI prototype for the **Redesign Intro to Marketing as Brand Strategy in an AI World** hackathon challenge (Elon University AI Summit).

A student runs five Socratic phases — persona, assumptions, positioning, campaign, defense — with a Claude Sonnet 4.6 tutor that **challenges every input and refuses to produce finished answers**. At the end the CLI writes a `strategy-brief.md` the student can defend live.

## Clone-to-demo in 4 steps

```bash
# 1. Clone and enter the repo
git clone <this-repo-url> brand-strategy-tutor && cd brand-strategy-tutor

# 2. Install dependencies
npm install

# 3. Set your Anthropic API key
cp .env.example .env
# Edit .env and paste your ANTHROPIC_API_KEY

# 4. Start a session
ANTHROPIC_API_KEY=$(grep ANTHROPIC_API_KEY .env | cut -d= -f2) npm start
```

A judge can clone, install, set the key, run `npm start`, and reach phase 5 in a single sitting.

## What you will see

```
Brand Strategy Tutor — redesigned Intro to Marketing assignment
Five phases. The tutor will challenge you. It will not write the strategy for you.

Pick a brand for this session:
  [1] Allbirds (sustainable footwear, considering a US college-campus push)
  [2] Liquid Death (canned water, considering an Olympic-athlete sponsorship pivot)
  [3] Notion (productivity software, launching a creator-economy plan in 2026)
  [c] supply your own brand
Choice: 1

Started session for Allbirds...

=== Phase 1 of 5: Persona generation ===
Goal: Build a sharp, falsifiable target persona for the chosen brand.

Tutor: Tell me which brand you are working on and who you think the buyer is. Anything you already believe about them counts — give me your messy first draft.

You: _
```

Type your reply. The tutor pushes back. Type `next` to advance (after at least 3 exchanges). Type `quit` to save and resume later.

## What the repo contains

```
src/
  index.ts             # CLI entry — guided session, readline I/O
  tutor.ts             # Claude Sonnet 4.6 client with the Socratic system prompt
  phases.ts            # 5-phase catalog (id, title, goal, system addendum)
  state.ts             # JSON session persistence with atomic write-rename
  brief-generator.ts   # Generates strategy-brief.md from session state
faculty/
  assignment-brief.md          # The redesigned assignment, faculty-facing
  rubric.md                    # 100-point rubric with AI-use integrity gate
  ai-use-policy.md             # What the AI is for and not for
  prompt-pack.md               # Examples of weak vs. strong student inputs
  ai-literacy-session-plan.md  # 75-minute lesson plan for the week before
before-after.md        # Three-minute judge-friendly comparison
state/                 # JSON session files (created at runtime, gitignored)
```

## Configuration

| Env var | Default | Purpose |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | _required_ | Anthropic API key |
| `ANTHROPIC_MODEL` | `claude-sonnet-4-6` | Model id |

## Verifying the Socratic property

The pedagogical claim rests on one constraint: the tutor must challenge, never finish. To verify, run a session and inspect any saved transcript:

```bash
cat state/session-*.json | jq '.phases[].turns[] | select(.role=="tutor")'
```

Every tutor turn should contain at least one question. None should produce a finished persona, positioning statement, or campaign.

## Hackathon scope and explicit non-goals

This is a prototype, not production software. No multi-user accounts, no LMS integration, no automatic grading, no cross-machine sync. Sessions live in `state/` on the local disk. See `.code-oz/artifacts/SPEC.md` for the full constraint list.

## License

Hackathon prototype — Elon University AI Summit, May 2026.
