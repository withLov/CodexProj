# Product Direction: SupportDraft

SupportDraft helps people prepare clear support requests for problems with devices and online services. It uses only details the user provides, asks one focused question when a useful request cannot yet be drafted, and returns a concise draft the user can copy into a support channel.

The MVP uses sample situations and one OpenAI Responses API call per submission. It does not diagnose the issue or submit the request on the user's behalf.

## Decision record

- Status: Selected
- Decision date: 2026-11-28
- Target user: A person who needs to explain a device or online service problem to customer support
- Useful task: Turn a rough problem description into a clear support request, asking one focused question when a key detail is missing
- Demo input: "My internet drops every evening around 8 pm. I restarted the router and checked the cables, but it keeps happening."
- Expected result: A concise draft stating the problem, timing, troubleshooting already tried, and the help requested; unknown details are marked as not provided
- Unclear input: "It doesn't work. Help."
- Clarifying question: Ask what is not working and what the user was trying to do
- Acceptance criteria: Complete and unclear-input flows are demoable; the result uses only user-provided facts; the API key remains server-side; users can open a version history from the page and see a short summary of changes
## Constraints from the event

- Build an app or agent that completes one useful task with the OpenAI API.
- Make a Responses API SDK call using GPT-6.2 Astra or GPT-6.2 Sol.
- Keep the API key on the server and out of browser code and source control.
- Demonstrate one complete example flow and one unclear-input flow.
- Make the main action easy for a new person to try in under two minutes.
