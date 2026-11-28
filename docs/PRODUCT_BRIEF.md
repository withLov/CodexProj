# Product Direction: SupportDraft

SupportDraft helps people in Austria prepare retailer-specific action plans and formal German support letters for faulty devices. The user selects the seller and a preferred outcome—replacement with a new item or refund. The plan recommends the contact and return route described in the selected seller's published guidance. The letter states the user's preferred outcome as a request for the seller to assess, not as a guaranteed entitlement. If key details are missing, the agent asks one focused question before drafting. Policy sources and verification dates are visible in the UI.

The MVP uses sample situations and one OpenAI Responses API call per submission. It does not diagnose the issue or submit the request on the user's behalf.

## Decision record

- Status: Selected
- Decision date: 2026-11-28
- Target user: A person in Austria who needs to explain a device problem to the retailer or marketplace seller that sold it
- Useful task: Turn a rough device problem into a store-specific action plan and support letter, using a selected seller's verified service guidance and the user's preferred replacement or refund outcome
- Demo input: Select MediaMarkt Austria and replacement; enter: "My new coffee machine leaks water from the bottom during every brew. I bought it from MediaMarkt Austria last week, kept the invoice, and have not tried to repair it."
- Expected result: A concrete repair/complaint route and a formal German letter addressed to MediaMarkt Austria, requesting a new replacement item while asking the store to assess which remedy applies
- Unclear input: "It doesn't work. Help."
- Clarifying question: Ask what device is affected and what happens when the user tries to use it
- Acceptance criteria: Complete and unclear-input flows are demoable; the user can choose replacement or refund; results contain separate action-plan and German-letter sections; the letter addresses the selected retailer; the store selector shows official sources and verification dates for MediaMarkt Austria, Alza.at, and electronic4you.at; the model uses only user facts and selected seller guidance; third-party marketplace sellers get a neutral plan; API key remains server-side; version history is accessible from the page
## Constraints from the event

- Build an app or agent that completes one useful task with the OpenAI API.
- Make a Responses API SDK call using GPT-6.2 Astra or GPT-6.2 Sol.
- Keep the API key on the server and out of browser code and source control.
- Demonstrate one complete example flow and one unclear-input flow.
- Make the main action easy for a new person to try in under two minutes.
