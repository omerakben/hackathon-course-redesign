import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { generateStrategyBrief } from "./brief-generator.js";
import { PHASES, SCENARIOS, getPhase } from "./phases.js";
import {
  advancePhase,
  appendStudentNote,
  appendTurn,
  listSessions,
  loadSession,
  newSession,
  phaseProgress,
  saveSession,
} from "./state.js";
import { tutorModelInUse, tutorReply } from "./tutor.js";
import type { SessionState } from "./types.js";

const HELP_TEXT = `
Slash commands:
  /advance  — mark this phase complete and move to the next (writes the brief on phase 5).
  /note <x> — record a private student note in the current phase log.
  /phase    — show the current phase and progress.
  /brief    — force-regenerate strategy-brief.md from the current state.
  /help     — show this help.
  /quit     — save and exit. Resume later with: npx tsx src/index.ts
`;

function printBanner(): void {
  output.write(
    [
      "",
      "================================================================",
      "  Brand Strategy in an AI World — Socratic studio",
      "  Elon University AI Summit hackathon prototype",
      `  Tutor model: ${tutorModelInUse()}`,
      "================================================================",
      "",
    ].join("\n")
  );
}

function printPhaseHeader(session: SessionState): void {
  const phase = getPhase(session.currentPhase);
  const { current, total } = phaseProgress(session);
  output.write(
    [
      "",
      `--- Phase ${current} of ${total}: ${phase.title} ---`,
      `Goal: ${phase.goal}`,
      "(type /help for slash commands)",
      "",
    ].join("\n")
  );
}

function printOpener(session: SessionState): void {
  const phase = getPhase(session.currentPhase);
  output.write(`\nProfessor Halsey:\n${phase.opener}\n\n`);
  appendTurn(session, { role: "tutor", content: phase.opener });
}

async function pickOrCreateSession(rl: ReturnType<typeof createInterface>): Promise<SessionState> {
  const existing = await listSessions();
  if (existing.length > 0) {
    output.write("\nExisting sessions:\n");
    existing.slice(0, 5).forEach((s, i) => {
      output.write(`  [${i + 1}] ${s.brand} — phase ${s.currentPhase} — updated ${s.updatedAt}\n`);
    });
    output.write("  [n] New session\n\n");
    const pick = (await rl.question("Pick a session number, or 'n' for new: ")).trim().toLowerCase();
    if (pick !== "n" && pick !== "") {
      const idx = Number.parseInt(pick, 10);
      if (Number.isFinite(idx) && idx >= 1 && idx <= existing.length) {
        const target = existing[idx - 1];
        if (target) {
          const loaded = await loadSession(target.sessionId);
          if (loaded) {
            output.write(`\nResuming session for ${loaded.brand.name} at phase ${loaded.currentPhase}.\n`);
            return loaded;
          }
        }
      }
    }
  }

  output.write("\nPick a brand to work with:\n");
  SCENARIOS.forEach((s, i) => {
    output.write(`  [${i + 1}] ${s.name}\n      ${s.description}\n`);
  });
  output.write(`  [c] Bring your own brand\n\n`);
  const pick = (await rl.question("Pick a scenario number, or 'c' for custom: ")).trim().toLowerCase();
  let brandName: string;
  let brandDescription: string;
  let scenarioKey: string | undefined;

  if (pick === "c") {
    brandName = (await rl.question("Brand name: ")).trim() || "Unnamed brand";
    brandDescription = (await rl.question("One-paragraph context (what does it do, who runs it, what's the constraint?): ")).trim() || "(no description)";
  } else {
    const idx = Number.parseInt(pick, 10);
    const fallback = SCENARIOS[0];
    if (!fallback) throw new Error("No scenarios configured.");
    const chosen = Number.isFinite(idx) && idx >= 1 && idx <= SCENARIOS.length ? SCENARIOS[idx - 1] ?? fallback : fallback;
    brandName = chosen.name;
    brandDescription = chosen.description;
    scenarioKey = chosen.key;
    output.write(`\nUsing scenario: ${chosen.name}\n`);
  }

  const session = newSession(brandName, brandDescription, scenarioKey);
  await saveSession(session);
  return session;
}

async function handleSlashCommand(line: string, session: SessionState, rl: ReturnType<typeof createInterface>): Promise<{ exit?: boolean; advanced?: boolean }> {
  const [cmd, ...rest] = line.trim().split(/\s+/);
  switch (cmd) {
    case "/help":
      output.write(HELP_TEXT);
      return {};
    case "/phase": {
      const { current, total } = phaseProgress(session);
      output.write(`\nPhase ${current} of ${total}: ${getPhase(session.currentPhase).title}\n`);
      return {};
    }
    case "/note": {
      const note = rest.join(" ").trim();
      if (!note) {
        output.write("Usage: /note <text>\n");
        return {};
      }
      appendStudentNote(session, note);
      await saveSession(session);
      output.write("Note saved.\n");
      return {};
    }
    case "/advance": {
      const phaseTitle = getPhase(session.currentPhase).title;
      const next = advancePhase(session);
      await saveSession(session);
      if (next) {
        output.write(`\nPhase complete: ${phaseTitle}.\n`);
        return { advanced: true };
      }
      output.write(`\nFinal phase complete: ${phaseTitle}. Generating strategy brief...\n`);
      try {
        const path = await generateStrategyBrief(session);
        session.briefPath = path;
        await saveSession(session);
        output.write(`Strategy brief written to ${path}.\n`);
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        output.write(`Brief generation failed: ${reason}\n`);
      }
      return { exit: true };
    }
    case "/brief": {
      output.write("Regenerating strategy brief from current state...\n");
      try {
        const path = await generateStrategyBrief(session);
        session.briefPath = path;
        await saveSession(session);
        output.write(`Strategy brief written to ${path}.\n`);
      } catch (err) {
        const reason = err instanceof Error ? err.message : String(err);
        output.write(`Brief generation failed: ${reason}\n`);
      }
      return {};
    }
    case "/quit":
    case "/exit":
      output.write("Saving session. Resume any time with: npx tsx src/index.ts\n");
      return { exit: true };
    default:
      output.write(`Unknown command: ${cmd}. Type /help.\n`);
      return {};
  }
}

async function runPhase(session: SessionState, rl: ReturnType<typeof createInterface>): Promise<{ exit: boolean }> {
  printPhaseHeader(session);
  const phaseLog = session.phases[session.currentPhase];
  if (phaseLog.turns.length === 0) {
    printOpener(session);
    await saveSession(session);
  } else {
    const lastTutor = [...phaseLog.turns].reverse().find((t) => t.role === "tutor");
    if (lastTutor) {
      output.write(`\nProfessor Halsey (resumed):\n${lastTutor.content}\n\n`);
    }
  }

  while (true) {
    const line = await rl.question("You: ");
    const trimmed = line.trim();
    if (!trimmed) continue;

    if (trimmed.startsWith("/")) {
      const result = await handleSlashCommand(trimmed, session, rl);
      if (result.exit) return { exit: true };
      if (result.advanced) return { exit: false };
      continue;
    }

    appendTurn(session, { role: "student", content: trimmed });
    await saveSession(session);

    let reply: string;
    try {
      reply = await tutorReply({ session, studentMessage: trimmed, phaseId: session.currentPhase });
    } catch (err) {
      const reason = err instanceof Error ? err.message : String(err);
      output.write(`\n[tutor error] ${reason}\nTry again, or /quit to save and exit.\n\n`);
      continue;
    }
    appendTurn(session, { role: "tutor", content: reply });
    await saveSession(session);
    output.write(`\nProfessor Halsey:\n${reply}\n\n`);
  }
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  if (argv.includes("--help") || argv.includes("-h")) {
    output.write(
      [
        "Brand Strategy in an AI World — Socratic studio",
        "",
        "Usage: npx tsx src/index.ts",
        "",
        "Environment:",
        "  ANTHROPIC_API_KEY  Required. Anthropic API key for the Claude tutor.",
        "  ANTHROPIC_MODEL    Optional. Defaults to claude-sonnet-4-6.",
        "",
        "Phases (in order):",
        ...PHASES.map((p) => `  ${p.index + 1}. ${p.title}`),
        "",
        HELP_TEXT.trim(),
        "",
      ].join("\n")
    );
    return;
  }
  if (argv.includes("--version") || argv.includes("-v")) {
    output.write("brand-strategy-ai-tutor 0.1.0\n");
    return;
  }

  printBanner();

  if (!process.env.ANTHROPIC_API_KEY) {
    output.write(
      "Warning: ANTHROPIC_API_KEY is not set. The tutor will fail on the first message.\n" +
        "Set it with: export ANTHROPIC_API_KEY=sk-ant-...\n\n"
    );
  }

  const rl = createInterface({ input, output });
  rl.on("close", () => {
    // ctrl-d / ctrl-c — let the main loop's exit path do the saving
  });

  try {
    const session = await pickOrCreateSession(rl);
    while (true) {
      const { exit } = await runPhase(session, rl);
      if (exit) break;
    }
  } finally {
    rl.close();
  }
}

main().catch((err) => {
  output.write(`Fatal: ${err instanceof Error ? err.message : String(err)}\n`);
  process.exit(1);
});
