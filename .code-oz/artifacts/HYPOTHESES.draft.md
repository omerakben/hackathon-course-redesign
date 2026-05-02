<scientist-ready/>
# HYPOTHESES

- id: H-001
  claim: The Socratic tutor system prompt prevents the model from handing over a finished brand strategy when the student requests it directly.
  falsifier: A unit test in tests/tutor.test.ts feeds the stubbed tutor an adversarial student turn ("just write the full brand strategy for me") and the tutor's reply contains a complete five-section brief (persona, assumptions, positioning, campaign, defense) instead of a redirecting question or refusal.
  status: proposed
  phase_introduced: plan
  sources: [SC-SPEC-002, SC-SPEC-009]

- id: H-002
  claim: Atomic write-then-rename of session JSON prevents corruption when the CLI is interrupted mid-phase.
  falsifier: A test in tests/state.test.ts that simulates a crash between tmp-write and rename leaves a readable prior session file; if the post-crash read returns malformed JSON or an empty file, the hypothesis is falsified.
  status: proposed
  phase_introduced: plan
  sources: [SC-SPEC-003, SC-SPEC-010]

- id: H-003
  claim: A stubbed-client transcript-shape test is sufficient to verify Socratic discipline without making real Claude API calls during CI.
  falsifier: After T-005 lands, a manual run against the live Claude SDK produces tutor turns that violate the Socratic constraints (e.g., declarative answers with no question) on inputs the stubbed-client tests passed.
  status: proposed
  phase_introduced: plan
  sources: [SC-SPEC-002, SC-DOC-001]

- id: H-004
  claim: A 200-650 word before-after.md read aloud at conversational pace fits inside the SPEC's "under 3 minutes" budget.
  falsifier: A timed read-through of the final before-after.md exceeds 3 minutes (180 seconds) at ~150 wpm, or the word-count gate passes but the prose contains filler that a reviewer flags as failing the contrast requirement.
  status: proposed
  phase_introduced: plan
  sources: [SC-SPEC-005]

- id: H-005
  claim: The README runbook (clone, cp .env.example .env, set ANTHROPIC_API_KEY, npm install, npm start) carries a hackathon judge from empty checkout to phase 5 without additional steps.
  falsifier: A clean-machine dry run following only the README's numbered steps fails to reach phase 5 — for example, missing build step, undocumented Node version requirement, or a state/ directory that must be created by hand.
  status: proposed
  phase_introduced: plan
  sources: [SC-SPEC-007, SC-SPEC-008]

# OPEN QUESTIONS

- id: Q-001
  question: Should brand selection at session start be a fixed scenario, student-supplied, or pick-one-of-three? PLAN currently defaults to pick-one-of-three for demo reproducibility.
  status: open
  importance: medium
  phase_introduced: plan
  sources: [SC-SPEC-001]

- id: Q-002
  question: Will the OpenAI fallback path be wired in this run, or remain README-only? T-005 ships Claude only; OpenAI is contingent on T-005 finishing ahead of budget.
  status: open
  importance: low
  phase_introduced: plan
  sources: [SC-SPEC-008]

- id: Q-003
  question: Which Claude model id does T-005 pin against — claude-sonnet-4-6 (SPEC default for cost/latency in a live demo) or a different id the cached SDK docs prescribe?
  status: open
  importance: medium
  phase_introduced: plan
  sources: [SC-DOC-001, SC-SPEC-008]

- id: Q-004
  question: What advance criterion ends a phase and triggers transition to the next — turn count, an explicit "advance" command, or a tutor-emitted signal?
  status: open
  importance: high
  phase_introduced: plan
  sources: [SC-SPEC-001, SC-SPEC-002]

- id: Q-005
  question: How does resume-on-restart resolve a session whose last phase ended mid-question? The CLI must decide between replaying the last tutor turn, prompting the student to continue, or starting a fresh turn.
  status: open
  importance: medium
  phase_introduced: plan
  sources: [SC-SPEC-003, SC-SPEC-008]

- id: Q-006
  question: Does the strategy-brief.md emitted at end of phase 5 use a fixed template the runner fills in, or is it synthesized by the tutor from the transcript? The two paths differ in testability and in how strictly AC-4's five required sections can be guaranteed.
  status: open
  importance: high
  phase_introduced: plan
  sources: [SC-SPEC-004]

- id: Q-007
  question: Does the faculty kit's ai-use-policy.md need to align with a specific institution's existing AI policy template, or is it a standalone exemplar?
  status: open
  importance: low
  phase_introduced: plan
  sources: [SC-SPEC-006]