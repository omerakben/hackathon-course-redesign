import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { PhaseId } from "./phases.ts";

export interface TutorTurn {
  role: "student" | "tutor";
  content: string;
  ts: string;
}

export interface PhaseLog {
  id: PhaseId;
  turns: TutorTurn[];
  studentSummary?: string;
  completedAt?: string;
}

export interface Session {
  id: string;
  brand: string;
  createdAt: string;
  updatedAt: string;
  currentPhase: PhaseId;
  phases: PhaseLog[];
  done: boolean;
}

const STATE_DIR = path.resolve(process.cwd(), "state");

export async function ensureStateDir(): Promise<void> {
  await fs.mkdir(STATE_DIR, { recursive: true });
}

export function newSession(brand: string): Session {
  const now = new Date().toISOString();
  return {
    id: randomUUID(),
    brand,
    createdAt: now,
    updatedAt: now,
    currentPhase: "persona-generation",
    phases: [
      { id: "persona-generation", turns: [] },
      { id: "assumption-testing", turns: [] },
      { id: "positioning-comparison", turns: [] },
      { id: "campaign-drafting", turns: [] },
      { id: "defense-prep", turns: [] },
    ],
    done: false,
  };
}

function fileFor(sessionId: string): string {
  return path.join(STATE_DIR, `session-${sessionId}.json`);
}

export async function saveSession(session: Session): Promise<void> {
  await ensureStateDir();
  session.updatedAt = new Date().toISOString();
  const finalPath = fileFor(session.id);
  const tmpPath = `${finalPath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(session, null, 2), "utf8");
  await fs.rename(tmpPath, finalPath);
}

export async function loadSession(sessionId: string): Promise<Session> {
  const raw = await fs.readFile(fileFor(sessionId), "utf8");
  return JSON.parse(raw) as Session;
}

export async function listSessions(): Promise<Session[]> {
  await ensureStateDir();
  const files = await fs.readdir(STATE_DIR);
  const sessions: Session[] = [];
  for (const f of files) {
    if (!f.startsWith("session-") || !f.endsWith(".json")) continue;
    try {
      const raw = await fs.readFile(path.join(STATE_DIR, f), "utf8");
      sessions.push(JSON.parse(raw) as Session);
    } catch {
      // Skip unreadable files; demo robustness over strict validation.
    }
  }
  sessions.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  return sessions;
}

export function phaseLog(session: Session, id: PhaseId): PhaseLog {
  const log = session.phases.find((p) => p.id === id);
  if (!log) throw new Error(`phase not initialized: ${id}`);
  return log;
}

export function appendTurn(session: Session, id: PhaseId, role: TutorTurn["role"], content: string): void {
  phaseLog(session, id).turns.push({ role, content, ts: new Date().toISOString() });
}
