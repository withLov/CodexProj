import { getPolicyReferences } from './policy-repository.js';

export function analyzeCasePolicies(customerCase) {
  const retrieval = getPolicyReferences({
    retailerId: customerCase.retailer_id,
    retailerName: customerCase.retailer,
    country: customerCase.country
  });
  const retailerPolicies = retrieval.references.filter((reference) => reference.category === 'official_retailer_policy');
  const consumerLaws = retrieval.references.filter((reference) => reference.category === 'consumer_law');

  return {
    jurisdiction: customerCase.country || null,
    intent: customerCase.intent,
    issue_type: customerCase.issue_type,
    evidence_categories: {
      official_retailer_policies: retailerPolicies,
      applicable_consumer_laws: consumerLaws,
      user_provided_facts: customerCase.user_facts,
      ai_generated_recommendations: []
    },
    legal_analysis_status: consumerLaws.length ? 'reference_only' : 'unavailable',
    retailer_policy_status: retailerPolicies.length ? 'reference_available' : 'unavailable',
    limitations: [
      'References are evidence for drafting, not a decision about eligibility or outcome.',
      'Retailer service guidance is separate from statutory consumer rights.',
      'A requested refund must be phrased as the customer’s requested resolution, not as a guaranteed entitlement.'
    ],
    missing_reference_data: [
      ...(!customerCase.country ? ['Country is not established.'] : []),
      ...(!retailerPolicies.length ? [`No verified retailer policy is available for ${customerCase.retailer || 'the selected seller'} in ${customerCase.country || 'the selected country'}.`] : []),
      ...(!consumerLaws.length ? [`No verified consumer-law reference is available for ${customerCase.country || 'the selected country'}.`] : []),
      ...retrieval.warnings
    ],
    retrieved_at: new Date().toISOString()
  };
}
