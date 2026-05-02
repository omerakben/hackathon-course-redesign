import Anthropic from "@anthropic-ai/sdk";
import { getPhase } from "./phases.js";
import type { PhaseId, SessionState, Turn } from "./types.js";

const DEFAULT_MODEL = process.env.ANTHROPIC_MODEL?.trim() || "claude-sonnet-4-6";
const MAX_TOKENS = 600;

let client: Anthropic | null = null;

function getClient(): Anthropic {
  if (client) return client;
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY is not set. Run `export ANTHROPIC_API_KEY=sk-ant-...` (or copy .env.example to .env) and try again."
    );
  }
  client = new Anthropic({ apiKey });
  return client;
}

// Maps the session's stored turn log to the Anthropic message format. We only
// pass turns from the *current* phase so each phase opens with a fresh focus
// without losing the multi-turn rhythm inside the phase.
function turnsToMessages(turns: Turn[]): Array<{ role: "user" | "assistant"; content: string }> {
  return turns
    .filter((t) => t.role === "student" || t.role === "tutor")
    .map((t) => ({
      role: t.role === "student" ? "user" : "assistant",
      content: t.content,
    }));
}

export interface TutorReplyInput {
  session: SessionState;
  studentMessage: string;
  phaseId: PhaseId;
}

export async function tutorReply({ session, studentMessage, phaseId }: TutorReplyInput): Promise<string> {
  const phase = getPhase(phaseId);
  const phaseLog = session.phases[phaseId];

  const systemPrompt = [
    phase.systemPrompt,
    "",
    `Brand context the student is working with:`,
    `Name: ${session.brand.name}`,
    `Description: ${session.brand.description}`,
    "",
    `Current phase goal: ${phase.goal}`,
    `Advance criterion (do not announce — use it to decide when to pivot tone): ${phase.advanceHint}`,
  ].join("\n");

  const priorMessages = turnsToMessages(phaseLog.turns);
  const messages: Array<{ role: "user" | "assistant"; content: string }> = [
    ...priorMessages,
    { role: "user", content: studentMessage },
  ];

  const anthropic = getClient();
  const response = await anthropic.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: MAX_TOKENS,
    system: systemPrompt,
    messages,
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Tutor returned no text content.");
  }
  return textBlock.text.trim();
}

// One-shot helper for generating the strategy brief at end of phase 5. The
// brief is a synthesis, not a Socratic exchange, so we use a different system
// prompt that *does* allow the model to produce structured prose.
export async function synthesizeBriefSection(args: {
  brandName: string;
  brandDescription: string;
  sectionTitle: string;
  sectionInstruction: string;
  excerpts: string;
}): Promise<string> {
  const anthropic = getClient();
  const response = await anthropic.messages.create({
    model: DEFAULT_MODEL,
    max_tokens: 700,
    system: `You are a marketing strategy editor. Read the student's transcript excerpts and write a tight, faithful summary of what the student decided — not what you think the right answer is. Quote the student where their phrasing is distinctive. Three short paragraphs maximum. No marketing jargon, no filler. If the student did not produce content for a section, write a single sentence acknowledging the gap rather than inventing material.`,
    messages: [
      {
        role: "user",
        content: [
          `Brand: ${args.brandName}`,
          `Brand context: ${args.brandDescription}`,
          ``,
          `Section to write: ${args.sectionTitle}`,
          `What this section should contain: ${args.sectionInstruction}`,
          ``,
          `Transcript excerpts (student turns and tutor questions):`,
          args.excerpts || "(no transcript available)",
        ].join("\n"),
      },
    ],
  });

  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("Brief synthesis returned no text content.");
  }
  return textBlock.text.trim();
}

export function tutorModelInUse(): string {
  return DEFAULT_MODEL;
}
