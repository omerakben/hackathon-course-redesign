import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { PHASES, phaseById, nextPhase, type Phase } from "./phases.ts";
import {
  appendTurn,
  listSessions,
  loadSession,
  newSession,
  phaseLog,
  saveSession,
  type Session,
} from "./state.ts";
import { createTutor, type TutorClient } from "./tutor.ts";
import { generateBrief } from "./brief-generator.ts";

const PREBUILT_BRANDS = [
  "Allbirds (sustainable footwear, considering a US college-campus push)",
  "Liquid Death (canned water, considering an Olympic-athlete sponsorship pivot)",
  "Notion (productivity software, launching a creator-economy plan in 2026)",
];

async function main() {
  const tutor = createTutor();
  const rl = readline.createInterface({ input, output });

  console.log("\nBrand Strategy Tutor — redesigned Intro to Marketing assignment");
  console.log("Five phases. The tutor will challenge you. It will not write the strategy for you.\n");

  const session = await pickOrStartSession(rl);
  await runSession(rl, tutor, session);
  rl.close();
}

async function pickOrStartSession(rl: readline.Interface): Promise<Session> {
  const existing = await listSessions();
  const open = existing.filter((s) => !s.done);
  if (open.length > 0) {
    console.log("Open sessions found:");
    open.slice(0, 5).forEach((s, i) => {
      console.log(`  [${i + 1}] ${s.brand} — phase ${phaseById(s.currentPhase).index}/5 — updated ${s.updatedAt}`);
    });
    console.log("  [n] start a new session");
    const pick = (await rl.question("Pick an option: ")).trim().toLowerCase();
    if (pick !== "n" && pick !== "") {
      const idx = Number.parseInt(pick, 10) - 1;
      if (idx >= 0 && idx < open.length) {
        const reopened = await loadSession(open[idx].id);
        console.log(`\nResuming session for ${reopened.brand} at phase ${phaseById(reopened.currentPhase).index}/5.\n`);
        return reopened;
      }
    }
  }
  return startNewSession(rl);
}

async function startNewSession(rl: readline.Interface): Promise<Session> {
  console.log("\nPick a brand for this session:");
  PREBUILT_BRANDS.forEach((b, i) => console.log(`  [${i + 1}] ${b}`));
  console.log("  [c] supply your own brand");
  const pick = (await rl.question("Choice: ")).trim().toLowerCase();
  let brand: string;
  if (pick === "c") {
    brand = (await rl.question("Brand name and one sentence of context: ")).trim();
    if (!brand) brand = "Untitled brand";
  } else {
    const idx = Number.parseInt(pick, 10) - 1;
    brand = PREBUILT_BRANDS[idx] ?? PREBUILT_BRANDS[0];
  }
  const session = newSession(brand);
  await saveSession(session);
  console.log(`\nStarted session for ${brand}.\n`);
  return session;
}

async function runSession(rl: readline.Interface, tutor: TutorClient, session: Session): Promise<void> {
  while (!session.done) {
    const phase = phaseById(session.currentPhase);
    await runPhase(rl, tutor, session, phase);
    const upcoming = nextPhase(phase.id);
    if (!upcoming) {
      session.done = true;
      await saveSession(session);
      const briefPath = await generateBrief(session);
      console.log(`\nAll five phases complete. Strategy brief written to ${briefPath}.`);
      console.log("Open it, read it back, and bring it to the live defense round.\n");
      return;
    }
    session.currentPhase = upcoming.id;
    await saveSession(session);
  }
}

async function runPhase(rl: readline.Interface, tutor: TutorClient, session: Session, phase: Phase): Promise<void> {
  console.log(`\n=== Phase ${phase.index} of 5: ${phase.title} ===`);
  console.log(`Goal: ${phase.goal}`);
  console.log(`\nTutor: ${phase.opener}\n`);

  let turnsTaken = 0;
  while (true) {
    const studentInput = (await rl.question("You: ")).trim();
    if (!studentInput) {
      console.log("(empty — type something or 'next' to advance, 'quit' to save and exit)\n");
      continue;
    }
    if (studentInput.toLowerCase() === "quit") {
      await saveSession(session);
      console.log(`\nSaved. Resume any time — your session id is ${session.id}.\n`);
      process.exit(0);
    }
    if (studentInput.toLowerCase() === "next") {
      if (turnsTaken < phase.minTurns) {
        console.log(`(at least ${phase.minTurns} exchanges before advancing — currently ${turnsTaken})\n`);
        continue;
      }
      const summaryRaw = await rl.question(
        "Before advancing, write the one or two sentences you want recorded in the brief for this phase: ",
      );
      const log = phaseLog(session, phase.id);
      log.studentSummary = summaryRaw.trim();
      log.completedAt = new Date().toISOString();
      await saveSession(session);
      console.log(`\nPhase ${phase.index} captured.\n`);
      return;
    }

    appendTurn(session, phase.id, "student", studentInput);
    await saveSession(session);

    let reply: string;
    try {
      reply = await tutor.respond({ phase, session, studentMessage: studentInput });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.log(`\n[tutor error: ${msg}]\nTry again, or type 'quit' to save and exit.\n`);
      continue;
    }

    appendTurn(session, phase.id, "tutor", reply);
    await saveSession(session);
    turnsTaken += 1;

    console.log(`\nTutor: ${reply}\n`);
    if (turnsTaken >= phase.minTurns) {
      console.log(`(type 'next' to advance to phase ${phase.index + 1}, or keep going)\n`);
    }
  }
}

main().catch((err) => {
  console.error(`\nFatal: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
