# SupportDraft Case-First UX and Ticket System

**Status:** implementation plan only; this document does not implement the changes.

## Summary

Simplify complaint intake, make each Case the user-facing unit for one product, and keep the app focused on Austrian consumer complaints and Austrian sellers. Retain the vanilla JavaScript frontend, Node.js/Express API, staged case-analysis pipeline, server-side OpenAI integration, and current visual style.

## Current architecture

- `public/index.html`, `public/app.js`, and `public/styles.css` render one localized intake form and result view. The interface currently requires a situation and retailer and asks users to select an outcome, recipient, and tone. The UI-language switch is in the header; letter language is lower in the form. One optional JPEG, PNG, or WebP photo is supported up to 4 MB.
- `server.js` exposes retailer and store aliases, a staged `/api/cases` workflow for intake, clarification, analysis, letter generation, and validation, plus `/api/triage` for the current UI. Domain logic is split across `src/case-domain.js`, `src/case-intake.js`, `src/case-questions.js`, `src/policy-analysis.js`, `src/letter-generation.js`, and `src/letter-validation.js`.
- `src/case-store.js` is an in-memory Map. Cases disappear when the server restarts. The UI has no Case overview or persistent Case detail view. Current product/API docs support Austria and Germany; this proposal narrows the product to Austria only.

## Revised user flow

1. Show a Case overview with a prominent **New case** action. For a first-time user, show the simple composer as the empty state.
2. Require only the problem description. Keep the six category controls as optional suggestion chips; replace the retailer selector with optional free text; remove the required preferred-outcome control and upfront recipient/tone selectors. Keep dictation and the existing photo uploader.
3. Put the letter-language selector directly below the hero title, before the supporting copy and composer. Keep Deutsch as the default, with English and Russian available. Leave the separate UI-language switch in the header.
4. Create one Case for one product complaint. The AI classifies the problem, extracts supported product and purchase facts, distinguishes the contractual seller from a marketplace platform, and selects a recipient and suitable tone. If essential context is missing, ask one focused question. If the description contains multiple products, ask which product this Case concerns.
5. Show analysis, Austrian legal references, and the generated letter in the Case. Offer friendlier, firmer, and more formal revisions only after generation; save each letter version to the Case.
6. Let users add correspondence and evidence, copy or open the letter in mail, and update Case status/history. Because mail-to does not report delivery, marking a message sent is manual.

## Case model and persistence

Extend the existing `customer_case` domain model rather than creating a second unrelated model:

```text
Case {
  id, createdAt, updatedAt, status,
  product: { name, model, serial, price, currency },
  purchase: { date, channel, orderNumber, proofOfPurchase },
  seller: { contractualSeller, marketplace, manufacturer },
  problem: { description, categoryHint, classifiedCategory },
  analysis: { recipient, selectedTone, legalGrounds, missingInformation },
  evidence: [{ id, name, mimeType, size, blob, addedAt }],
  letters: [{ id, subject, body, language, tone, followUp, createdAt }],
  conversation: [{ id, speaker, text, createdAt }],
  correspondence: [{ id, direction, text, createdAt, evidenceIds }],
  statusHistory: [{ from, to, changedAt }]
}
```

Keep a single `product` per Case; separate products require separate Cases. Add browser IndexedDB as the durable source of truth for the Case collection and image blobs. This browser-local store avoids a server database, accounts, or external infrastructure and is needed for persistent Case history plus binary evidence. Keep the existing one-file picker interaction: users add images one at a time (JPEG/PNG/WebP, 4 MB each), with no PDF or multi-file selection.

The current Express CaseStore may remain an in-memory processing cache, but it must not be the only copy. Read Cases and the overview from IndexedDB. Send a validated Case snapshot to the existing case-operation endpoints and return the updated snapshot, so clarification, analysis, and letter work can continue after an Express restart without adding a database. Send only the newly attached image with that analysis request; retain earlier evidence locally with the Case.

Statuses: `draft`, `analysis`, `ready_to_send`, `sent`, `waiting_for_response`, `action_required`, `resolved`, and `closed`. Set `analysis` during model work, `action_required` when a question is waiting, and `ready_to_send` after a letter passes validation. Sending, waiting, resolving, and closing are explicit user actions recorded in status history.

## Frontend and API changes

- Modify `public/index.html`, `public/app.js`, and `public/styles.css` for the hero language selector, optional composer fields, Case overview/detail, per-Case evidence and correspondence, status history, and post-generation tone revisions. Add `public/case-store.js` as a small IndexedDB module; keep the existing no-build static frontend.
- Keep `GET /api/retailers` and `/api/stores` as compatibility aliases and sources for optional suggestions. Keep the staged case endpoints (`POST /api/cases`, `/questions`, `/analyze`, `/generate-letter`, `/validate`, and `GET /api/cases/:id`); extend their inputs/outputs to accept and return the client Case snapshot. The overview list comes from IndexedDB, so no server list endpoint is needed. Keep `/api/triage` during the UI transition, accepting old situation, retailer, recipient, outcome, and tone fields as optional hints rather than requirements.
- Extend the existing extraction and analysis schemas with optional category hint, free-text seller, contractual-seller and marketplace identities, AI category, selected recipient, AI-selected tone, and evidence-backed purchase/product details. The initial analysis chooses tone; only a later revision request can override it. Preserve staged clarification and letter-validation responses.
- Restrict `SUPPORTED_COUNTRIES` and legal/policy selection to Austria. Do not show German retailers or use German legal references. Update `docs/API.md`, `docs/PRODUCT_BRIEF.md`, and README claims to match this Austria-only scope and browser-local Case persistence.
- Use a curated Austrian legal-reference set and return only grounds relevant to the facts. Examples include VGG §§ 10 and 12 for goods defects/remedies and FAGG § 11 for qualifying distance/off-premises withdrawals, subject to its conditions. [VGG § 10](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Anlage=&Artikel=&Gesetzesnummer=20011654&Paragraf=10&Uebergangsrecht=), [VGG § 12](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Anlage=&Artikel=&Gesetzesnummer=20011654&Paragraf=12&Uebergangsrecht=), [FAGG § 11](https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Anlage=&Artikel=&Gesetzesnummer=20008847&Paragraf=11&Uebergangsrecht=). Ask instead of guessing seller identity, jurisdiction, or legal eligibility.

## Implementation sequence and acceptance checks

1. Extend the existing Case domain and define status transitions; add the IndexedDB store and pure model tests.
2. Update staged request validation and AI schemas for optional hints, seller/marketplace distinction, automatic recipient/tone, Austrian references, and client-supplied Case snapshots.
3. Build the Case overview/detail and simplified composer, including a letter-language selector directly below the hero title.
4. Connect clarification, evidence, correspondence, letter revisions, validation, and manual status changes to each Case.
5. Verify text-only submission, optional category/seller, one-product-per-Case, Case isolation, persistence across reload and server restart, tone revisions, and status history. Run `npm run check` and require GitHub CI before merging.

## Compatibility and risks

- The current UI submits required category, retailer, outcome, recipient, and tone. Keep `/api/triage` and accept those legacy fields as non-authoritative hints until the new Case UI replaces it.
- IndexedDB is limited to this browser and can be cleared by the user; Cases do not sync across devices and no export/backup is included in v1.
- The in-memory Express cache is not the source of truth; operations must work from validated client snapshots after a server restart.
- Receipt OCR and marketplace-seller identification can fail. Ask the user instead of assigning liability to the marketplace without evidence.
- Tone/status changes do not send mail. The user remains responsible for reviewing and sending letters. SupportDraft is not legal advice.
</proposed_plan>
