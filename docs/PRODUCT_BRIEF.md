# Product Direction: SupportDraft

SupportDraft helps consumers in Austria prepare retailer-aware action plans and support letters for common purchase problems: an order did not arrive, an item arrived damaged, a device stopped working, the customer wants to return a purchase, a refund has not arrived, or another issue occurred. The user selects the seller, preferred outcome (replacement with a new item or refund), recipient, letter language, and tone. The interface is available in Russian, English, and German. Users can dictate their description or attach one optional evidence photo.

The assistant uses published guidance for selected Austrian retailers when it applies, asks one focused question if a necessary detail is missing, then returns a practical action plan, a ready-to-send letter, and concise general rights notes when relevant. The user’s requested outcome is a preference, not a promised entitlement. Consumer-rights notes are general information, link to official EU guidance, and do not replace legal advice. The user reviews and sends the letter themselves.

## Decision record

- Status: Selected
- Decision date: 2026-11-28
- Target user: A consumer in Austria who needs help contacting the seller, a marketplace, or a manufacturer about a purchase issue
- Useful task: Turn a rough purchase complaint into store-aware next steps and a clear letter in the chosen language
- Situations: Missing delivery, damaged item, faulty item, return request, refund not received, and another purchase issue
- Demo input: Select MediaMarkt Austria, replacement, and seller; enter: "My new coffee machine leaks water from the bottom during every brew. I bought it from MediaMarkt Austria last week, kept the invoice, and have not tried to repair it."
- Expected result: Store-specific action steps, a letter addressed to MediaMarkt in the chosen language, and any relevant general rights notes with an official EU source
- Unclear input: "It doesn't work. Help."
- Clarifying behavior: Ask one focused question in the selected interface language and provide short answer choices while allowing a free-text answer
- Acceptance criteria: All six situations are selectable; users can choose a replacement or refund preference, recipient, letter language, and tone; text and optional image input are validated; dictation degrades gracefully when unsupported; results include an action plan, letter, and relevant sourced rights notes; selected retailer sources remain visible; follow-up, copy, and mail actions work; the API key stays server-side; the version history remains accessible

## Constraints from the event

- Build an app or agent that completes one useful task with the OpenAI API.
- Make a Responses API SDK call using GPT-6.2 Sol.
- Keep the API key on the server and out of browser code and source control.
- Demonstrate a complete letter flow and a clarification flow.
- Make the main action easy for a new person to try in under two minutes.
