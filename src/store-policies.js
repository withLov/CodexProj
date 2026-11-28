const VERIFIED_ON = '2026-11-28';

/** @typedef {'Austria' | 'Germany'} SupportedCountry */

export const STORE_POLICIES = [
  {
    id: 'mediamarkt-at',
    retailer: 'MediaMarkt',
    country: 'Austria',
    name: 'MediaMarkt Austria',
    summary: 'Take small devices to a repair center with the invoice if available. For large appliances, contact support with the order number, photos, and serial number. Marketplace orders go to their seller.',
    guidance: 'MediaMarkt Austria says small devices can be brought to an in-store repair center with the device and, if available, the invoice. For large appliances, contact its support form with the order number, clear photos, and serial number. Its warranty FAQ says a confirmed defect may lead to repair, replacement, or refund, subject to assessment and applicable conditions. If the order was made through MediaMarkt Marketplace, contact the marketplace seller directly. Build a concise plan using the appropriate channel, and phrase the selected remedy as the customer\'s preference for MediaMarkt to assess; do not claim eligibility or promise the result.',
    policyType: 'support_process',
    sources: [
      { label: 'MediaMarkt Austria repair FAQ', url: 'https://hilfe.mediamarkt.at/app/answers/detail/a_id/6916/~/reparatur-eines-defekten-produktes' },
      { label: 'MediaMarkt Austria warranty FAQ', url: 'https://hilfe.mediamarkt.at/app/answers/detail/a_id/19782/~/gew%C3%A4hrleistung' }
    ],
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'mediamarkt-de',
    retailer: 'MediaMarkt',
    country: 'Germany',
    name: 'MediaMarkt Germany',
    summary: 'MediaMarkt Germany describes repair routes for defective devices and distinguishes manufacturer warranty service from seller statutory warranty.',
    guidance: 'MediaMarkt Germany directs customers with a device under manufacturer warranty to the manufacturer and also offers store and service-center repair routes. Its page says customers may contact local service staff and should bring an invoice or delivery note; the order or delivery number helps customer support. Repair costs and available routes depend on the circumstances. This service guidance does not determine statutory rights or refund eligibility.',
    policyType: 'support_process',
    sources: [
      { label: 'MediaMarkt Germany repair and maintenance', url: 'https://www.mediamarkt.de/de/service/reparatur-wartung' }
    ],
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'alza-at',
    retailer: 'Alza.at',
    country: 'Austria',
    name: 'Alza.at',
    summary: 'Start an online complaint, describe the defect, and state whether you prefer a replacement or refund. The final outcome depends on the authorized service provider’s assessment.',
    guidance: 'Alza.at asks customers to create an online complaint case and describe the defect in detail. The order or complaint number is useful; visible damage can be documented with photos. The item can be brought to a Vienna branch or sent by post after completing the online form. Alza allows customers to state a preference for a new item or refund, while the concrete solution depends on the authorized service provider. Include the customer\'s selected preference and recommend the online complaint route, but do not promise the result or eligibility.',
    policyType: 'complaints_process',
    sources: [
      { label: 'Alza.at service and complaints', url: 'https://m.alza.at/service-bei-alza' },
      { label: 'Alza.at complaint rules', url: 'https://www.alza.at/reklamationsordnung' }
    ],
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'electronic4you-at',
    retailer: 'electronic4you.at',
    country: 'Austria',
    name: 'electronic4you.at',
    summary: 'Use electronic4you’s repair form with proof of purchase, or contact the manufacturer directly for warranty service; direct manufacturer handling may be faster.',
    guidance: 'electronic4you accepts repair requests using a completed repair form and suitable proof of purchase. It says warranty repairs can be handled by the manufacturer or through the retailer and recommends contacting the manufacturer directly for faster processing. Its terms describe repair or replacement as possible remedies and refund or contract cancellation only in specified circumstances. Recommend its repair form or manufacturer service based on the reported situation, state the customer\'s preferred remedy, and ask the store to confirm what is available after assessment. Do not imply eligibility.',
    policyType: 'warranty_service_process',
    sources: [
      { label: 'electronic4you repair service', url: 'https://www.electronic4you.at/service-center/reparatur/' },
      { label: 'electronic4you terms and conditions', url: 'https://www.electronic4you.at/unternehmen/agb' }
    ],
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'other',
    retailer: null,
    country: null,
    name: 'Other store / marketplace seller',
    summary: 'No verified store policy is selected. The draft will ask the seller or manufacturer for the applicable service steps without assuming store rules.',
    guidance: 'No verified store-specific policy was provided. Do not invent or assume a policy. Draft a neutral request asking the responsible seller or manufacturer to confirm the service process and required documents.',
    policyType: 'unverified',
    sources: [],
    verifiedOn: ''
  }
];

for (const policy of STORE_POLICIES) {
  policy.sourceLabel = policy.sources[0]?.label || '';
  policy.sourceUrl = policy.sources[0]?.url || '';
}

export function getStorePolicy(id) {
  return STORE_POLICIES.find((policy) => policy.id === id) || null;
}

export function resolveStorePolicy(retailer, country) {
  const normalizedRetailer = String(retailer || '').toLocaleLowerCase('en').replace(/[^a-z0-9]/g, '');
  const normalizedCountry = String(country || '').toLocaleLowerCase('en');

  if (!normalizedRetailer) return null;
  if (normalizedRetailer === 'other' || normalizedRetailer.includes('marketplaceseller')) {
    return getStorePolicy('other');
  }

  if (normalizedRetailer.includes('mediamarkt')) {
    if (normalizedCountry === 'austria' || normalizedCountry === 'at') return getStorePolicy('mediamarkt-at');
    if (normalizedCountry === 'germany' || normalizedCountry === 'de') return getStorePolicy('mediamarkt-de');
    return null;
  }
  if (normalizedRetailer.includes('alza')) {
    return !normalizedCountry || normalizedCountry === 'austria' || normalizedCountry === 'at'
      ? getStorePolicy('alza-at')
      : null;
  }
  if (normalizedRetailer.includes('electronic4you')) {
    return !normalizedCountry || normalizedCountry === 'austria' || normalizedCountry === 'at'
      ? getStorePolicy('electronic4you-at')
      : null;
  }
  return null;
}

export function getPublicStorePolicies() {
  return STORE_POLICIES.map(({ id, retailer, country, name, summary, sourceLabel, sourceUrl, sources, verifiedOn }) => ({
    id,
    retailer,
    country,
    name,
    summary,
    sourceLabel,
    sourceUrl,
    sources,
    verifiedOn,
    policyAvailable: Boolean(sources.length && verifiedOn)
  }));
}
