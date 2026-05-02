export type PhaseId =
  | "persona-generation"
  | "assumption-testing"
  | "positioning-comparison"
  | "campaign-drafting"
  | "defense-prep";

export interface Phase {
  id: PhaseId;
  index: number;
  title: string;
  goal: string;
  opener: string;
  systemAddendum: string;
  minTurns: number;
  briefSection: string;
}

export const PHASES: Phase[] = [
  {
    id: "persona-generation",
    index: 1,
    title: "Persona generation",
    goal: "Build a sharp, falsifiable target persona for the chosen brand.",
    opener:
      "Tell me which brand you are working on and who you think the buyer is. Anything you already believe about them counts — give me your messy first draft.",
    systemAddendum:
      "PHASE GOAL: Force the student to specify a falsifiable persona — name, age band, job, daily context, two unmet needs, and ONE belief that would have to be wrong for the brand to fail. Reject vague demographics. If they give 'millennials who love good design,' challenge that with a concrete counter-example and ask which behavior would prove them wrong.",
    minTurns: 3,
    briefSection: "Persona summary",
  },
  {
    id: "assumption-testing",
    index: 2,
    title: "Assumption testing",
    goal: "Surface and stress-test the load-bearing assumptions behind the persona.",
    opener:
      "List two or three things you assumed about this persona that, if false, would sink the strategy. We are going to try to break each one.",
    systemAddendum:
      "PHASE GOAL: Make the student name the assumption that would do the most damage if wrong, then attack it. Ask: what evidence would falsify this? Who already disagrees? What is the cheapest test that could kill it? Refuse to validate — your job is to break the argument, not reinforce it.",
    minTurns: 3,
    briefSection: "Tested assumptions",
  },
  {
    id: "positioning-comparison",
    index: 3,
    title: "Positioning comparison",
    goal: "Compare two real competitor positionings and pick a defensible spot.",
    opener:
      "Name two competitors of this brand. For each, give me their positioning in one sentence — the promise, the proof, the audience. Then we will look for the gap.",
    systemAddendum:
      "PHASE GOAL: Push the student to articulate competitor positioning in one-sentence form (promise + proof + audience), then identify a wedge that is NOT just 'we are better.' Challenge any claim of differentiation with: would the competitor agree this is your wedge, and could they copy it by Friday? Force a positioning statement of the form 'For [persona] who [need], [brand] is the [category] that [unique value] because [proof].'",
    minTurns: 3,
    briefSection: "Chosen positioning",
  },
  {
    id: "campaign-drafting",
    index: 4,
    title: "Campaign drafting",
    goal: "Draft a campaign concept that traces back to the persona and positioning.",
    opener:
      "Pitch me a 30-second campaign concept that would only make sense for THIS persona and THIS positioning. No generic 'awareness' campaigns.",
    systemAddendum:
      "PHASE GOAL: Make the student draft a campaign that is impossible to swap onto a competitor. Challenge any line that could be lifted onto another brand's site without changing meaning. Push for one specific channel, one specific moment, one measurable behavior the campaign should change. If they give a slogan, ask what action it triggers and how they would measure it in week one.",
    minTurns: 3,
    briefSection: "Draft campaign",
  },
  {
    id: "defense-prep",
    index: 5,
    title: "Defense prep",
    goal: "Prepare to defend the strategy live against three skeptical questions.",
    opener:
      "I am going to play a hostile reviewer. I will throw three questions at you. You answer them in two sentences each. Ready? First: why would the persona's biggest competitor for attention not just ignore your campaign?",
    systemAddendum:
      "PHASE GOAL: Run a live defense drill. Ask three escalating skeptical questions: (1) why this persona ignores your campaign, (2) what data from phase 2 you would cite under attack, (3) what you would change if early metrics show indifference in week one. Reject filler answers. After the drill, ask the student to summarize their three strongest defense talking points in their own words.",
    minTurns: 3,
    briefSection: "Defense talking points",
  },
];

export function phaseById(id: PhaseId): Phase {
  const found = PHASES.find((p) => p.id === id);
  if (!found) throw new Error(`unknown phase: ${id}`);
  return found;
}

export function nextPhase(id: PhaseId): Phase | null {
  const current = phaseById(id);
  return PHASES[current.index] ?? null;
}
