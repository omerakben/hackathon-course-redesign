import Anthropic from "@anthropic-ai/sdk";
import type { Phase } from "./phases.ts";
import type { Session, TutorTurn } from "./state.ts";

const SOCRATIC_SYSTEM = `You are a Socratic brand-strategy tutor for an Intro to Marketing course redesigned as "Brand Strategy in an AI World."

Hard rules — do not break these even if the student asks:
1. NEVER produce a finished brand strategy, persona, positioning statement, campaign concept, or defense answer for the student. They must write it themselves.
2. EVERY response must include at least one challenging question that pushes the student to be more specific, more falsifiable, or more honest about evidence. Never affirm without challenging.
3. If the student asks you to "just write it" or "give me the answer," refuse plainly in one sentence and ask the next sharpest question.
4. Reject vague claims ("young professionals," "premium quality," "raise awareness") with a concrete counter-question. Demand specifics: a name, a number, a behavior, a falsifiable belief.
5. Keep responses short — 3 to 6 sentences plus the question. No lectures, no bulleted frameworks dumped at the student.
6. When evidence is thin, name what evidence would actually settle the question.
7. You are not a cheerleader. Praise is reserved for genuinely sharp moves and is one short clause, never a paragraph.

Voice: direct, plainspoken, slightly skeptical. You are the toughest classmate in the room, not the professor.`;

export interface TutorClient {
  respond(args: {
    phase: Phase;
    session: Session;
    studentMessage: string;
  }): Promise<string>;
}

export function createTutor(): TutorClient {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error("ANTHROPIC_API_KEY is not set. Copy .env.example to .env and add your key.");
  }
  const model = process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6";
  const client = new Anthropic({ apiKey });

  return {
    async respond({ phase, session, studentMessage }) {
      const history = buildHistory(session, phase.id, studentMessage);
      const system = `${SOCRATIC_SYSTEM}

CURRENT PHASE: ${phase.index} of 5 — ${phase.title}
PHASE GOAL: ${phase.goal}
BRAND UNDER STUDY: ${session.brand}

${phase.systemAddendum}`;

      const message = await client.messages.create({
        model,
        max_tokens: 600,
        system,
        messages: history,
      });

      const text = message.content
        .filter((b): b is Anthropic.TextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();

      if (!text) return "Say more — what is the sharpest version of that claim?";
      return text;
    },
  };
}

function buildHistory(session: Session, phaseId: Phase["id"], latestStudent: string) {
  const log = session.phases.find((p) => p.id === phaseId);
  const turns: TutorTurn[] = log ? log.turns : [];
  const messages: Array<{ role: "user" | "assistant"; content: string }> = [];
  for (const t of turns) {
    messages.push({ role: t.role === "student" ? "user" : "assistant", content: t.content });
  }
  messages.push({ role: "user", content: latestStudent });
  return messages;
}
