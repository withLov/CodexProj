import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGAL_REFERENCES } from './legal-references.js';
import { getPublicStorePolicies, STORE_POLICIES } from './store-policies.js';

const ADDITIONAL_REFERENCES_DIRECTORY = fileURLToPath(new URL('../data/policies/', import.meta.url));
const COUNTRIES = new Set(['Austria', 'Germany']);
const CATEGORIES = new Set(['official_retailer_policy', 'consumer_law']);

function retailerReferences() {
  return STORE_POLICIES
    .filter((policy) => policy.retailer && policy.country && policy.sources?.length && policy.verifiedOn)
    .flatMap((policy) => policy.sources.map((source, index) => ({
      id: index === 0 ? `${policy.id}-service` : `${policy.id}-${source.label.toLocaleLowerCase('en').replace(/[^a-z0-9]+/g, '-')}`,
      retailer: policy.retailer,
      country: policy.country,
      category: 'official_retailer_policy',
      policy_type: policy.policyType,
      policy_content: policy.guidance,
      source: source.url,
      sourceLabel: source.label,
      last_verified: policy.verifiedOn,
      notes: 'Official retailer service guidance. It does not replace or determine statutory consumer rights.'
    })));
}

export function validateAdditionalPolicyReference(reference) {
  if (!reference || typeof reference !== 'object' || Array.isArray(reference)) {
    return { ok: false, error: 'Each policy reference must be a JSON object.' };
  }

  const requiredStrings = ['id', 'country', 'category', 'policy_type', 'policy_content', 'source', 'last_verified'];
  if (requiredStrings.some((field) => typeof reference[field] !== 'string' || !reference[field].trim())) {
    return { ok: false, error: 'Policy reference is missing a required string field.' };
  }
  if (!/^[a-z0-9][a-z0-9-]{1,79}$/.test(reference.id)) {
    return { ok: false, error: 'Policy reference id must use lowercase letters, digits, and hyphens.' };
  }
  if (!COUNTRIES.has(reference.country)) return { ok: false, error: 'Policy reference country must be Austria or Germany.' };
  if (!CATEGORIES.has(reference.category)) return { ok: false, error: 'Policy reference category is unsupported.' };
  if (reference.category === 'official_retailer_policy' && (typeof reference.retailer !== 'string' || !reference.retailer.trim())) {
    return { ok: false, error: 'Retailer policy references need a retailer name.' };
  }
  if (reference.category === 'consumer_law' && reference.retailer !== null) {
    return { ok: false, error: 'Consumer-law references must set retailer to null.' };
  }
  if (reference.policy_content.length > 12000) return { ok: false, error: 'Policy content exceeds 12000 characters.' };
  const verifiedDate = new Date(`${reference.last_verified}T00:00:00.000Z`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(reference.last_verified)
    || Number.isNaN(verifiedDate.getTime())
    || verifiedDate.toISOString().slice(0, 10) !== reference.last_verified) {
    return { ok: false, error: 'last_verified must be a date in YYYY-MM-DD format.' };
  }

  let source;
  try {
    source = new URL(reference.source);
  } catch {
    return { ok: false, error: 'Policy reference source must be a valid HTTPS URL.' };
  }
  if (source.protocol !== 'https:') return { ok: false, error: 'Policy reference source must use HTTPS.' };

  return {
    ok: true,
    value: {
      id: reference.id,
      retailer: reference.retailer,
      country: reference.country,
      category: reference.category,
      policy_type: reference.policy_type,
      policy_content: reference.policy_content.trim(),
      source: source.href,
      last_verified: reference.last_verified,
      notes: typeof reference.notes === 'string' ? reference.notes.trim() : ''
    }
  };
}

export function loadAdditionalPolicyReferences(directory = ADDITIONAL_REFERENCES_DIRECTORY) {
  if (!existsSync(directory)) return { references: [], warnings: [] };

  const references = [];
  const warnings = [];
  const files = readdirSync(directory).filter((file) => file.toLowerCase().endsWith('.json')).sort();

  for (const file of files) {
    try {
      const parsed = JSON.parse(readFileSync(join(directory, file), 'utf8'));
      const records = Array.isArray(parsed) ? parsed : parsed.references;
      if (!Array.isArray(records)) throw new Error('The file must contain a JSON array or a references array.');

      for (const record of records) {
        const result = validateAdditionalPolicyReference(record);
        if (!result.ok) throw new Error(result.error);
        references.push(result.value);
      }
    } catch (error) {
      warnings.push(`${file}: ${error.message}`);
    }
  }

  return { references, warnings };
}

export function getPolicyReferences({ retailerId, retailerName, country }) {
  const selectedRetailer = STORE_POLICIES.find((policy) => policy.id === retailerId);
  const selectedRetailerName = selectedRetailer?.retailer || retailerName;
  const extra = loadAdditionalPolicyReferences();
  const catalogue = [...retailerReferences(), ...LEGAL_REFERENCES, ...extra.references];
  const references = catalogue.filter((reference) => {
    if (reference.country !== country) return false;
    if (reference.category === 'consumer_law') return true;
    return Boolean(selectedRetailerName && reference.retailer.toLocaleLowerCase('en') === selectedRetailerName.toLocaleLowerCase('en'));
  });

  return {
    references,
    warnings: extra.warnings,
    retailers: getPublicStorePolicies()
  };
}

export function getAvailableRetailers() {
  return getPublicStorePolicies();
}
