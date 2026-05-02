# Before / after — one assignment, redesigned

A 3-minute read for a non-expert judge. The contrast is the point.

---

## The original assignment

In the current Intro to Marketing course, the brand-strategy unit ends with this assignment: write a 5-page memo proposing a brand strategy for a small business. The memo includes a target customer, a positioning statement, and a draft campaign. It is graded on a 4-criterion rubric: clarity, evidence, originality, polish.

This assignment was designed before generative AI was available to every undergraduate. Today, a student can produce a competent 5-page memo in 20 minutes by typing the prompt "Write a brand strategy memo for [brand], including persona, positioning, and a campaign". The output reads like a B+ student wrote it.

The instructor cannot tell whether the student wrote it. The student cannot defend it under sharp questioning. The grade reflects polish, which is now free.

## The redesigned assignment

Same course unit. New assignment: a 5-phase Socratic studio with an AI tutor, ending in a live defense.

The student opens a CLI. The AI tutor (Professor Halsey, Claude Sonnet under the hood) walks them through five phases in order:

1. **Persona generation** — propose a customer; the tutor refuses demographics and demands behavior signals.
2. **Assumption testing** — name the load-bearing claims; the tutor demands a falsification test for each.
3. **Positioning comparison** — compare 2-3 positionings; the tutor demands a stated trade-off and a commitment.
4. **Campaign drafting** — draft channel, audience, message, CTA; the tutor checks coherence with the positioning.
5. **Defense prep** — the tutor plays a hostile reviewer and stress-tests the weakest joint.

The CLI saves a JSON transcript of every turn. At the end of phase 5 it generates `strategy-brief.md` — a synthesis of what the student decided. The student submits the brief, the transcript, and a 200-word reflection. Then they defend live for 10 minutes against the instructor playing a hostile reviewer.

## What changed and why

**The artifact is no longer the grade.** The grade is the transcript plus the live defense. AI can produce the brief; AI cannot produce 30 turns of student-tutor exchange where the student pushed back, named trade-offs, and committed to a position.

**The tutor is built to refuse.** The system prompt tells Halsey to never produce finished personas, positioning statements, or campaign copy. Every reply ends with a question. Students who try to "win the tutor" by asking for the answer get pushed back instead. The transcript shows this happening, and the rubric rewards it.

**The defense is the final check.** A student who borrowed their reasoning from a tool will fall apart on the third hostile follow-up. A student who wrestled with the tutor's questions will have answers — even when challenged with new evidence on the spot.

**Faculty get a real adoption kit.** The repo includes the assignment brief, a 4-criterion rubric with explicit anchors, an AI-use policy that names what is required and disallowed, a prompt pack students can read before the studio, and a 75-minute AI literacy lesson plan to run before launch. A faculty member can adopt the unit in one prep block.

The old assignment graded a 5-page memo. The new assignment grades whether a 19-year-old can defend a marketing decision under fire — which is the actual job marketing graduates take.
