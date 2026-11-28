# Adding policy references

The backend reads additional JSON reference files from this directory when it analyzes a case. Add one file per retailer, country, or legal topic. Files can contain a single JSON array or an object with a `references` array.

Each record must use this shape:

```json
{
  "id": "unique-lowercase-id",
  "retailer": "MediaMarkt",
  "country": "Austria",
  "category": "official_retailer_policy",
  "policy_type": "support_process",
  "policy_content": "A concise source-backed summary.",
  "source": "https://official.example/policy",
  "last_verified": "YYYY-MM-DD",
  "notes": "Scope and limitations."
}
```

Allowed countries are `Austria` and `Germany`. Use `official_retailer_policy` with a retailer name for store guidance. Use `consumer_law` with `retailer: null` for a legal reference. Sources must be official HTTPS URLs, and each summary must be checked against its source before it is added. The loader ignores invalid files and reports a warning; it never turns a missing source into a policy claim.
