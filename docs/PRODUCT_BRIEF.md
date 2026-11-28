# Product Direction: SupportDraft

SupportDraft helps people prepare clear support requests for device problems in Austria, tailored to the selected retailer's published service guidance. It asks one focused question when a useful request cannot yet be drafted and returns a concise draft the user can copy into a support channel. The source and verification date for each supported store profile are visible in the UI.

The MVP uses sample situations and one OpenAI Responses API call per submission. It does not diagnose the issue or submit the request on the user's behalf.

## Decision record

- Status: Selected
- Decision date: 2026-11-28
- Target user: A person in Austria who needs to explain a device problem to the retailer or marketplace seller that sold it
- Useful task: Turn a rough device problem into a store-specific support request, using a selected store's verified public service guidance and asking one focused question when a key detail is missing
- Demo input: Select MediaMarkt Austria and enter: "My new coffee machine leaks water from the bottom during every brew. I bought it from MediaMarkt Austria last week, kept the invoice, and have not tried to repair it. Please tell me how to arrange an inspection."
- Expected result: A concise draft describing the problem and request, with advice shaped by the selected store's published guidance; it does not claim the device qualifies for warranty service
- Unclear input: "It doesn't work. Help."
- Clarifying question: Ask what device is affected and what happens when the user tries to use it
- Acceptance criteria: Complete and unclear-input flows are demoable; the store selector shows official source and verification date for MediaMarkt Austria, Alza.at, and electronic4you.at; the model uses only user facts and selected seller guidance; third-party marketplace sellers get a neutral draft; API key remains server-side; version history is accessible from the page
## Constraints from the event

- Build an app or agent that completes one useful task with the OpenAI API.
- Make a Responses API SDK call using GPT-6.2 Astra or GPT-6.2 Sol.
- Keep the API key on the server and out of browser code and source control.
- Demonstrate one complete example flow and one unclear-input flow.
- Make the main action easy for a new person to try in under two minutes.
