const VERIFIED_ON = '2026-11-28';

export const STORE_POLICIES = [
  {
    id: 'mediamarkt-at',
    name: 'MediaMarkt Austria',
    summary: 'For small devices, MediaMarkt says to bring the device and, if available, the invoice to a repair center. Marketplace orders must go to the marketplace seller.',
    guidance: 'MediaMarkt Austria says small devices can be brought to an in-store repair center with the device and, if available, the invoice. For large appliances, its support asks for the order number, clear photos, and serial number through its contact form. Whether statutory warranty or manufacturer warranty applies must be checked. If the order was made through MediaMarkt Marketplace, contact the marketplace seller directly. Do not claim eligibility or promise free repair.',
    sourceLabel: 'MediaMarkt Austria repair FAQ',
    sourceUrl: 'https://hilfe.mediamarkt.at/app/answers/detail/a_id/6916/~/reparatur-eines-defekten-produktes',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'alza-at',
    name: 'Alza.at',
    summary: 'Alza asks customers to open an online complaint case and describe the defect. The result depends on the authorized service provider’s assessment.',
    guidance: 'Alza.at asks customers to create an online complaint case and describe the defect in detail. The order or complaint number is useful; visible damage can be documented with photos. Goods can be returned at a Vienna branch or sent by post after the online form is completed. The solution depends on the authorized service provider. Do not promise a repair, replacement, refund, or eligibility before assessment.',
    sourceLabel: 'Alza.at service and complaints',
    sourceUrl: 'https://m.alza.at/service-bei-alza',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'electronic4you-at',
    name: 'electronic4you.at',
    summary: 'Warranty repairs may be handled directly by the manufacturer or through electronic4you; the retailer recommends contacting the manufacturer’s service center.',
    guidance: 'electronic4you says warranty repairs can be handled through manufacturer service facilities or through the retailer. It recommends contacting the manufacturer service center directly for faster processing and offers support with claims on request. Do not state whether a particular repair qualifies; ask the customer to confirm the appropriate route for the device.',
    sourceLabel: 'electronic4you warranty service',
    sourceUrl: 'https://www.electronic4you.at/service-center/garantie',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'other',
    name: 'Other store / marketplace seller',
    summary: 'No verified store policy is selected. The draft will ask the seller or manufacturer for the applicable service steps without assuming store rules.',
    guidance: 'No verified store-specific policy was provided. Do not invent or assume a policy. Draft a neutral request asking the responsible seller or manufacturer to confirm the service process and required documents.',
    sourceLabel: '',
    sourceUrl: '',
    verifiedOn: ''
  }
];

export function getStorePolicy(id) {
  return STORE_POLICIES.find((policy) => policy.id === id) || null;
}

export function getPublicStorePolicies() {
  return STORE_POLICIES.map(({ id, name, summary, sourceLabel, sourceUrl, verifiedOn }) => ({
    id,
    name,
    summary,
    sourceLabel,
    sourceUrl,
    verifiedOn
  }));
}
