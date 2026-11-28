const VERIFIED_ON = '2026-11-28';

export const STORE_POLICIES = [
  {
    id: 'rozetka',
    name: 'ROZETKA (sold by ROZETKA)',
    summary: 'Warranty service is handled by manufacturer-authorized service centers. ROZETKA support can help when a suitable local center is unavailable.',
    guidance: 'ROZETKA states that warranty service is handled by manufacturer-authorized service centers, with the warranty period shown on each product page. If no suitable local center is available, the customer can contact ROZETKA service or use the stated shipping options. Do not infer warranty eligibility or a specific warranty period.',
    sourceLabel: 'ROZETKA warranty service',
    sourceUrl: 'https://help.rozetka.com.ua/p/45-kudy-zvernutysya-za-harantijnym-obsluhovuvannyam/',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'comfy',
    name: 'COMFY (sold by COMFY)',
    summary: 'Warranty terms depend on the product and manufacturer. For receipt-based warranty service, COMFY says to bring the product in its complete set and the purchase receipt.',
    guidance: 'COMFY says warranty service is provided within the manufacturer warranty period. For receipt-based warranty service, it says the product in its complete set and the purchase receipt are needed, and a separate warranty card may not be required. This guidance is conditional and does not apply to every product or marketplace seller. Never claim that the item is eligible; ask support to confirm the correct process for this purchase.',
    sourceLabel: 'COMFY receipt-based warranty FAQ',
    sourceUrl: 'https://faq.comfy.ua/check/?print=print',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'foxtrot',
    name: 'Foxtrot (sold by Foxtrot)',
    summary: 'For a breakdown during the warranty period, Foxtrot says to contact the purchase store or a nearby store and bring proof of purchase or a warranty card.',
    guidance: 'Foxtrot says that for a product breakdown during the warranty period, customers may visit the store of purchase or a nearby retail location. Its article lists the product (complete if possible), warranty card or receipt, and an identity document among the items to bring. Do not imply the product is under warranty or that repair is guaranteed; phrase these as the store\'s stated intake instructions and ask support to confirm what applies.',
    sourceLabel: 'Foxtrot warranty service FAQ',
    sourceUrl: 'https://faq.foxtrot.com.ua/article/413208',
    verifiedOn: VERIFIED_ON
  },
  {
    id: 'other',
    name: 'Other store / marketplace seller',
    summary: 'No verified store policy is selected. The draft will ask support for the applicable service steps without assuming store rules.',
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
