# Idea Workshop

The team has not chosen a product idea. Use this process to choose a useful, testable job before building more product features.

## Event constraints

- Build an app or agent that completes one useful task with the OpenAI API.
- Make one SDK call to the Responses API using GPT-6.2 Astra or GPT-6.2 Sol.
- Keep the API key on the server and out of browser code and source control.
- Demonstrate one complete example flow and one unclear-input flow.
- A new person should be able to try the main action in under two minutes.

## 30-minute team session

1. **Silent brainstorm — 5 minutes:** Each person writes down two real tasks they have recently struggled to complete. Name the person doing the task, not a broad industry.
2. **Idea cards — 8 minutes:** For each candidate, write the user, trigger, messy input, useful output, and what the agent should ask when input is unclear.
3. **Score — 7 minutes:** Each teammate scores candidates from 1–5 on frequency, pain, demo clarity, and feasibility with one Responses API call and sample data. Add the scores together.
4. **Red-team — 5 minutes:** For the top two, invent a confusing input and identify how the agent might make an unsafe or unsupported assumption.
5. **Choose or defer — 5 minutes:** Select one idea only if the team can write a clear input, output, and success criterion. Otherwise, gather one more piece of user evidence and repeat.

## Idea card

- Working name:
- Target user:
- Triggering situation:
- Current workaround or pain:
- One useful task the agent completes:
- Example input with enough detail:
- Expected output:
- Unclear input:
- One useful clarifying question:
- Why a new user can try it in two minutes:
- Can the MVP use sample data and one Responses API call?
- Biggest assumption to validate:

## Decision rule

Prefer a narrow workflow with an observable result over a general-purpose assistant. Do not add tools, integrations, accounts, persistent storage, or multiple models until the chosen user task requires them.

When the team agrees, record the selected idea, the evidence, and acceptance criteria in `PRODUCT_BRIEF.md`. Until then, keep `PRODUCT_BRIEF.md` marked `Not selected`.
