# SupportDraft API

The server exposes a case-oriented API for a React, Next.js, or other same-origin frontend. Case state is held in memory for the demo and is cleared when the server restarts. The Express JSON parser allows requests up to 7 MB to support the browser compatibility route's optional image input; case text and clarification fields have smaller per-field limits.

## Retailers

### `GET /api/retailers`

Returns retailer names, country, summary, and source availability. `GET /api/stores` remains as a compatibility alias for the existing UI.

Supported source profiles are MediaMarkt Austria, MediaMarkt Germany, Alza.at, and electronic4you.at. The “Other store / marketplace seller” option has no retailer-specific source.

## Create a case

### `POST /api/cases`

Request:

```json
{
  "message": "I bought Sony headphones from MediaMarkt Austria. After one week the left speaker stopped working. I want my money back, not a repair.",
  "retailer": "MediaMarkt",
  "country": "Austria",
  "language": "German"
}
```

`retailer`, `country`, and `language` are optional when the message provides them. Supported countries are Austria and Germany; supported assistance languages are German, English, and Russian. For cases in Austria, generated outgoing letters use German; when another assistance language is selected, the response also includes a translation for the user. The model only extracts facts supported by an exact evidence span in the user message or a clarification answer.

Response (`201 Created`):

```json
{
  "case_id": "generated-uuid",
  "status": "needs_clarification",
  "customer_case": {
    "retailer": "MediaMarkt",
    "country": "Austria",
    "product": "Sony headphones",
    "purchase_date": null,
    "order_number": null,
    "issue_type": "defect",
    "desired_resolution": "Refund"
  },
  "missing_information": [
    { "field": "purchase_date", "required_to_draft": false, "category": "user_purchase_information" }
  ],
  "questions": [
    "When did you buy the product? If available, please include the order number or say whether you have proof of purchase."
  ]
}
```

The exact extracted wording and question depend on the submitted message and selected language.

## Clarifications

### `POST /api/cases/{case_id}/questions`

Without an `answer`, returns the current missing-information list and next question. To submit an answer:

```json
{ "answer": "I bought them on 14 November 2026 and still have the invoice." }
```

The answer is extracted with the original message. Existing case facts are preserved unless the user supplies a correction or new value.

## Analyze a case

### `POST /api/cases/{case_id}/analyze`

Retrieves retailer references for the selected retailer and country, plus consumer-law references for that country. The response separates:

- `official_retailer_policies`
- `applicable_consumer_laws`
- `user_provided_facts`
- `ai_generated_recommendations`

The current analysis does not decide whether a customer qualifies for a remedy. If a source is unavailable, the response includes `missing_reference_data` and the agent must avoid claims based on that missing source.

## Generate and validate a letter

### `POST /api/cases/{case_id}/generate-letter`

Requires an analyzed case. It generates a structured letter and automatically validates factual claims and cited reference IDs. A successful response has `status: "validated"` and includes `generated_letter`; a blocked draft is not returned as a ready-to-send letter.

### `POST /api/cases/{case_id}/validate`

Runs the validation stage again for a generated candidate. Validation checks claims against the user's messages and the retrieved local references. It does not guarantee legal accuracy or an outcome from the retailer.

## Read a case

### `GET /api/cases/{case_id}`

Returns the complete case, status, analysis, missing information, and a letter only when validation passed.

## Compatibility endpoint

`POST /api/triage` powers the current browser flow. It accepts the selected situation, retailer, preferred outcome, recipient, interface and assistance languages, tone, clarification history, optional follow-up context, and an optional JPEG, PNG, or WebP image. Clarification turns can include `{ "question": "...", "answer": "..." }` entries so earlier answers remain available. The model returns either a focused question or an action plan, an outgoing letter, an optional user-language translation, and relevant rights notes. For an Austrian retailer, the outgoing letter is always German. New integrations should use the case workflow above.

## Error responses

- `400`: invalid input, unsupported country or language, or oversized text.
- `404`: case ID not found.
- `409`: required clarification, analysis, or letter-generation stage is missing.
- `422`: a compatibility-route letter did not pass validation.
- `502`: OpenAI error or malformed model output.
- `503`: `OPENAI_API_KEY` is not configured.

## Environment variables

- `OPENAI_API_KEY` — required for AI-backed endpoints; server-side only.
- `OPENAI_MODEL` — optional; defaults to `gpt-6.2-sol`.
- `PORT` — optional; defaults to `3000`.
