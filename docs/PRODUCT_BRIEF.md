# Product Direction: SupportDraft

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
- Letters are available in German, English, and Russian.

## MVP limitations

- Case records are in memory and disappear when the server restarts.
- Policy research uses bundled references and additional JSON files. The app does not browse the web at request time.
- Validation is AI-assisted with deterministic reference-ID checks; it is not legal advice or a substitute for human review.
- Only Austria and Germany are supported jurisdictions. Additional countries require separately verified legal and retailer sources.
