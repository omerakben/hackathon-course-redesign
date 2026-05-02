# AI literacy — one-session lesson plan

A 75-minute class held the week before the assignment runs. Goal: students leave with a working mental model of how an AI tutor differs from an AI ghostwriter, and they have personally experienced both.

## Learning outcomes

By the end of this session a student can:

1. Distinguish between AI as a generator of finished output and AI as a Socratic interlocutor, and explain in one sentence why the distinction matters for marketing work.
2. Identify three failure modes of AI-generated brand strategy (generic positioning, fabricated evidence, unfalsifiable claims).
3. Write a prompt that asks for challenge rather than answer, and demonstrate the difference in tutor behavior.
4. State the AI-use policy for the upcoming assignment in their own words.

## Materials

- Laptops with the Brand Strategy Tutor CLI cloned and `ANTHROPIC_API_KEY` set (instructor distributes a session-scoped key).
- Two prompt examples printed on a handout: one Socratic, one ghostwriter.
- One real brand brief from a previous semester to compare against AI-generated output.

## Schedule

| Time | Activity |
| --- | --- |
| 0:00–0:10 | Cold open: the instructor pastes "write me a brand strategy for Allbirds targeting Gen Z" into a generic AI chat in front of the class. Read the output aloud. Ask the room what's wrong with it. |
| 0:10–0:25 | Discussion: students name failure modes (generic, no evidence, no falsifiability). Instructor lists them on the board. |
| 0:25–0:45 | Hands-on: students run the Brand Strategy Tutor CLI through phase 1 only. The tutor refuses to write the persona. Students compare the experience to the cold-open chat. |
| 0:45–0:60 | Pair work: rewrite a generic AI prompt into a Socratic prompt. Each pair shares one example with the room. |
| 0:60–0:70 | Walk through the AI-use policy together. Students restate each rule in their own words. |
| 0:70–0:75 | Set the assignment. Confirm the API key is working on every laptop before class ends. |

## Discussion prompts

- "When you used the tutor in phase 1, did you find it more useful or more frustrating than a chatbot that just gives you the answer? Why?"
- "What kind of marketing work is AI-generated output good for? What kind is it bad for?"
- "If a competitor's intern can produce the same brand strategy you can in twenty minutes with ChatGPT, what's your job?"

## Common failure modes during the session

- **Students try to break the tutor** by asking it to "just write the answer." Good — show the refusal and discuss why it's there.
- **Students get frustrated and quit phase 1**. Pair them with someone further along and have them watch.
- **API key fails mid-class**. Have a printed transcript of a sample session to fall back on.

## Pre-class faculty checklist

- [ ] Run the CLI yourself the day before. Read the tutor's voice.
- [ ] Confirm API quota is sufficient for class size.
- [ ] Print the prompt-pack handout.
- [ ] Have one previous-semester brand brief ready to compare against AI output.
