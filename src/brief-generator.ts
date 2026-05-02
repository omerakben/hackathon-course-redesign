import { promises as fs } from "node:fs";
import path from "node:path";
import type { Session } from "./state.ts";
import { PHASES, phaseById } from "./phases.ts";

export async function generateBrief(session: Session): Promise<string> {
  const lines: string[] = [];
  lines.push(`# Strategy brief — ${session.brand}`);
  lines.push("");
  lines.push(`Session: \`${session.id}\``);
  lines.push(`Created: ${session.createdAt}`);
  lines.push(`Last updated: ${session.updatedAt}`);
  lines.push("");
  lines.push(
    "This brief is the student's own work, captured turn by turn during a Socratic AI-tutored session. " +
      "The tutor challenged but did not author. Each section below summarizes what the student wrote and decided.",
  );
  lines.push("");

  for (const phase of PHASES) {
    const log = session.phases.find((p) => p.id === phase.id);
    lines.push(`## ${phase.briefSection}`);
    lines.push("");
    lines.push(`*Phase ${phase.index} — ${phase.title}. Goal: ${phase.goal}*`);
    lines.push("");
    if (!log || log.turns.length === 0) {
      lines.push("_No student input recorded for this phase._");
      lines.push("");
      continue;
    }
    if (log.studentSummary) {
      lines.push(log.studentSummary.trim());
      lines.push("");
    }
    lines.push("<details><summary>Transcript</summary>");
    lines.push("");
    for (const turn of log.turns) {
      const speaker = turn.role === "student" ? "**Student**" : "_Tutor_";
      lines.push(`- ${speaker}: ${turn.content.replace(/\n+/g, " ")}`);
    }
    lines.push("");
    lines.push("</details>");
    lines.push("");
  }

  lines.push("## Honest disclosure");
  lines.push("");
  lines.push(
    "AI tutor model: Claude Sonnet 4.6, configured to challenge rather than answer. " +
      "All persona claims, assumptions, positioning choices, campaign drafts, and defense lines were written by the student. " +
      "The full session transcript is preserved in `state/session-" + session.id + ".json` for instructor review.",
  );
  lines.push("");

  const out = lines.join("\n");
  const target = path.resolve(process.cwd(), "strategy-brief.md");
  await fs.writeFile(target, out, "utf8");
  return target;
}

export function studentSummaryFromTurns(session: Session, phaseId: string): string {
  const phase = phaseById(phaseId as ReturnType<typeof phaseById>["id"]);
  const log = session.phases.find((p) => p.id === phase.id);
  if (!log) return "";
  const studentTurns = log.turns.filter((t) => t.role === "student").map((t) => t.content);
  return studentTurns.join("\n\n");
}
