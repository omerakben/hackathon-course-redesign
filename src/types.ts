// Domain types for the Brand Strategy in an AI World simulation.
//
// The five phase IDs are fixed by the SPEC (acceptance criterion 1) and ordered
// here in the order a student will walk through them. Every other module that
// reasons about phase order should consume PHASE_IDS rather than hard-coding.

export const PHASE_IDS = [
  "persona-generation",
  "assumption-testing",
  "positioning-comparison",
  "campaign-drafting",
  "defense-prep",
] as const;

export type PhaseId = (typeof PHASE_IDS)[number];

export interface PhaseDef {
  id: PhaseId;
  index: number;
  title: string;
  goal: string;
  systemPrompt: string;
  opener: string;
  advanceHint: string;
}

export type Role = "student" | "tutor" | "system";

export interface Turn {
  role: Role;
  content: string;
  ts: string;
}

export interface PhaseLog {
  id: PhaseId;
  startedAt: string;
  completedAt?: string;
  turns: Turn[];
  studentNotes: string[];
}

export interface SessionState {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  brand: {
    name: string;
    description: string;
    scenarioKey?: string;
  };
  currentPhase: PhaseId;
  phases: Record<PhaseId, PhaseLog>;
  briefPath?: string;
}
