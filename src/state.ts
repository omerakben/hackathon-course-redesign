import { mkdir, readFile, readdir, rename, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { PHASE_IDS, type PhaseId, type PhaseLog, type SessionState, type Turn } from "./types.js";

const STATE_DIR = "state";

function nowIso(): string {
  return new Date().toISOString();
}

function emptyPhaseLogs(): Record<PhaseId, PhaseLog> {
  const ts = nowIso();
  const phases = {} as Record<PhaseId, PhaseLog>;
  for (const id of PHASE_IDS) {
    phases[id] = { id, startedAt: ts, turns: [], studentNotes: [] };
  }
  return phases;
}

export function newSession(brandName: string, brandDescription: string, scenarioKey?: string): SessionState {
  const ts = nowIso();
  return {
    sessionId: randomUUID(),
    createdAt: ts,
    updatedAt: ts,
    brand: { name: brandName, description: brandDescription, scenarioKey },
    currentPhase: PHASE_IDS[0],
    phases: emptyPhaseLogs(),
  };
}

async function ensureStateDir(): Promise<void> {
  if (!existsSync(STATE_DIR)) {
    await mkdir(STATE_DIR, { recursive: true });
  }
}

function sessionPath(sessionId: string): string {
  return join(STATE_DIR, `session-${sessionId}.json`);
}

// Atomic write: write to .tmp then rename. If the process dies mid-write,
// the prior file (if any) is untouched.
export async function saveSession(session: SessionState): Promise<void> {
  await ensureStateDir();
  session.updatedAt = nowIso();
  const target = sessionPath(session.sessionId);
  const tmp = `${target}.tmp`;
  await writeFile(tmp, JSON.stringify(session, null, 2), "utf8");
  await rename(tmp, target);
}

export async function loadSession(sessionId: string): Promise<SessionState | null> {
  const target = sessionPath(sessionId);
  if (!existsSync(target)) return null;
  const raw = await readFile(target, "utf8");
  return JSON.parse(raw) as SessionState;
}

export async function listSessions(): Promise<Array<{ sessionId: string; brand: string; updatedAt: string; currentPhase: PhaseId }>> {
  await ensureStateDir();
  const files = await readdir(STATE_DIR);
  const sessions: Array<{ sessionId: string; brand: string; updatedAt: string; currentPhase: PhaseId }> = [];
  for (const f of files) {
    if (!f.startsWith("session-") || !f.endsWith(".json")) continue;
    try {
      const raw = await readFile(join(STATE_DIR, f), "utf8");
      const s = JSON.parse(raw) as SessionState;
      sessions.push({ sessionId: s.sessionId, brand: s.brand.name, updatedAt: s.updatedAt, currentPhase: s.currentPhase });
    } catch {
      // skip malformed files; never block the menu on a bad session
    }
  }
  sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return sessions;
}

export function appendTurn(session: SessionState, turn: Omit<Turn, "ts">): void {
  const phase = session.phases[session.currentPhase];
  phase.turns.push({ ...turn, ts: nowIso() });
}

export function appendStudentNote(session: SessionState, note: string): void {
  const phase = session.phases[session.currentPhase];
  phase.studentNotes.push(note);
}

export function advancePhase(session: SessionState): PhaseId | null {
  const idx = PHASE_IDS.indexOf(session.currentPhase);
  if (idx === -1) return null;
  session.phases[session.currentPhase].completedAt = nowIso();
  if (idx === PHASE_IDS.length - 1) return null;
  const next = PHASE_IDS[idx + 1];
  if (!next) return null;
  session.currentPhase = next;
  return next;
}

export function phaseProgress(session: SessionState): { current: number; total: number } {
  return {
    current: PHASE_IDS.indexOf(session.currentPhase) + 1,
    total: PHASE_IDS.length,
  };
}
