# Product Direction: SupportDraft

SupportDraft helps consumers in Austria or Germany turn a purchase problem into a retailer-aware action plan and a support letter. Users choose a store, a preferred remedy (replacement or refund), a recipient, assistance language, and tone. The interface supports Russian, English, and German; users can dictate or attach one optional evidence photo. Letters to Austrian retailers are always in German, with a translation in the selected assistance language when the user chooses Russian or English.

The one-request browser flow supports six situations, asks a focused clarification question when needed, and returns next steps, a letter, and relevant general rights notes. A case-oriented API also extracts evidence-backed facts, retrieves country-specific policy and legal references, and validates generated letters. Users review and send all correspondence themselves. A selected remedy is a request for the retailer to assess, not a promised entitlement.

## Decision record

- Status: Selected and expanded by the product owner on 2026-11-28
- Target user: A consumer in Austria or Germany contacting a retailer, marketplace seller, or manufacturer about a purchase problem
- Useful task: Turn a rough issue description into store-aware next steps and a clear support letter
- Situations: Missing delivery, damaged item, faulty item, return request, refund not received, and another issue
- Supported references: MediaMarkt Austria, MediaMarkt Germany, Alza.at, and electronic4you.at; other sellers receive neutral guidance
- Demo input: Select MediaMarkt Austria, replacement, and seller; describe a coffee machine that leaks during every brew and mention the invoice
- Expected result: A relevant store route, a letter addressed to MediaMarkt in the selected language, and rights notes only when relevant sources support them
- Unclear input: “It doesn't work. Help.”
- Clarifying behavior: Ask one focused question in the selected interface language, offer short answer choices, and accept a free-text reply

## Case workflow and evidence

1. Extract product, purchase details, issue, retailer, country, language, and desired outcome only from explicit user evidence.
2. Ask for essential missing information before drafting.
3. Retrieve retailer guidance and consumer-law references for the selected country.
4. Keep retailer policies, statutory law, user facts, and recommendations separate.
5. Generate and validate the letter and any reference IDs before returning it.

Retailer summaries use bundled references and official source links. Additional policy records can be added under `data/policies/`. The app does not browse at request time, determine legal eligibility, guarantee a remedy, or submit an appeal. Cases are stored in memory and cleared when the server restarts.

## Demo acceptance criteria

- All six situations are selectable; users can choose replacement or refund, recipient, letter language, and tone.
- Text and optional photo input are validated; dictation handles unsupported browsers gracefully.
- Results include retailer-aware next steps and a letter; relevant rights notes link to official sources.
- Missing details trigger one focused question, and the user can continue with a free-text answer.
- Follow-up, copy, mail, and version-history actions work; the API key stays on the server.
- The app demonstrates a complete letter flow and a clarification flow in under two minutes.

## Event constraints

- Make a Responses API SDK call using GPT-6.2 Sol.
- Keep credentials server-side and out of source control.
- Do not make deterministic tests depend on a live API key or spend API credits.
## Decision record

- Status: Selected; expanded by the product owner on 2026-11-28.
- Target user: A consumer in Austria or Germany who needs to contact an electronics retailer or marketplace seller about a purchase problem.
- Core task: Turn a rough description into a source-aware action plan and a professional support letter, asking for clarification when essential details are missing.
- Supported languages: German, English, and Russian.
- Supported retailer references: MediaMarkt Austria, MediaMarkt Germany, Alza.at, and electronic4you.at. Other retailers receive neutral guidance until verified references are added.

## Case workflow

1. Detect intent and extract product, purchase details, issue, retailer, country, language, and desired outcome from explicit user evidence.
2. Ask one focused question when the seller, jurisdiction, product, issue, desired outcome, or key purchase context is missing.
3. Retrieve local retailer guidance and consumer-law references for the selected country.
4. Keep retailer policies, statutory law, user facts, and recommendations in separate fields.
5. Generate a practical action plan and support letter, then validate facts and cited references before returning the letter.

Users can choose a replacement or refund as their preferred outcome. The letter asks the retailer to assess that preference; it never presents a remedy as guaranteed.

## Evidence and legal limits

- Retailer guidance already present in the repository remains the primary source for MediaMarkt Austria, Alza.at, and electronic4you.at. Existing action-plan references and additional official links are retained.
- MediaMarkt Germany guidance comes from its official repair and maintenance page.
- Austrian legal references use the official RIS consolidated VGG sections 10 and 12. German references use the official BGB sections 437, 439, and 477.
- Each reference records its country, source URL, category, and verification date. Retailer service guidance is not described as statutory law.
- The agent does not determine entitlement, guarantee a refund, or submit a request. Contract timing, seller identity, evidence, and statutory conditions can affect the result.
- Additional policies and legal references can be added as validated JSON files in `data/policies/`. Missing or invalid information is surfaced rather than invented.

## Demo acceptance criteria

- The MediaMarkt Austria headphone example is extracted without invented purchase details; missing purchase date or proof prompts a question.
- A German case retrieves German references and never Austrian references; an Austrian case never retrieves German references.
- Users can request a replacement or refund while the agent makes clear that the retailer assesses the request.
- Unknown retailers receive neutral guidance and an explicit warning that no verified retailer policy was available.
- The browser flow shows source links, an action plan, and validation status. The API key stays on the server.
- Plans and clarifications follow the selected assistance language; outgoing letters to Austrian retailers remain German and can include a user-language translation.

## MVP limitations

- Case records are in memory and disappear when the server restarts.
- Policy research uses bundled references and additional JSON files. The app does not browse the web at request time.
- Validation is AI-assisted with deterministic reference-ID checks; it is not legal advice or a substitute for human review.
- Only Austria and Germany are supported jurisdictions. Additional countries require separately verified legal and retailer sources.
