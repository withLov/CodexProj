import { CLARIFICATION_MAX_LENGTH } from './case-domain.js';

const QUESTIONS = {
  English: {
    retailer_country: 'Which retailer sold the product, and was it bought in Austria or Germany?',
    product_issue: 'Which product is affected, and what happened when you used it?',
    resolution: 'What outcome would you like to request from the seller?',
    purchase: 'When did you buy the product? If available, please include the order number or say whether you have proof of purchase.'
  },
  German: {
    retailer_country: 'Bei welchem Händler haben Sie das Produkt gekauft, und war der Kauf in Österreich oder Deutschland?',
    product_issue: 'Um welches Produkt geht es, und was ist bei der Verwendung passiert?',
    resolution: 'Welche Lösung möchten Sie vom Händler erbitten?',
    purchase: 'Wann haben Sie das Produkt gekauft? Wenn vorhanden, nennen Sie bitte die Bestellnummer und ob Sie einen Kaufnachweis haben.'
  },
  Russian: {
    retailer_country: 'У какого продавца вы купили товар и в какой стране — Австрии или Германии?',
    product_issue: 'Какой товар неисправен и что произошло при его использовании?',
    resolution: 'Какое решение вы хотите попросить у продавца?',
    purchase: 'Когда вы купили товар? Если есть, укажите номер заказа и сообщите, сохранился ли документ о покупке.'
  }
};

const REQUIRED_FIELDS = ['retailer', 'country', 'product', 'issue_description', 'desired_resolution'];

export function assessMissingInformation(customerCase) {
  const missing = [];
  for (const field of REQUIRED_FIELDS) {
    if (!customerCase[field]) {
      missing.push({ field, required_to_draft: true, category: 'user_purchase_information' });
    }
  }
  if (!customerCase.purchase_date) {
    missing.push({ field: 'purchase_date', required_to_draft: false, category: 'user_purchase_information' });
  }
  if (!customerCase.order_number && customerCase.proof_of_purchase !== 'available') {
    missing.push({ field: 'proof_of_purchase_or_order_number', required_to_draft: false, category: 'user_purchase_information' });
  }
  return missing;
}

export function buildClarifyingQuestion(customerCase, missingInformation = assessMissingInformation(customerCase)) {
  const questions = QUESTIONS[customerCase.language] || QUESTIONS.English;
  const requiredMissing = new Set(missingInformation.filter((item) => item.required_to_draft).map((item) => item.field));
  if (requiredMissing.has('retailer') || requiredMissing.has('country')) {
    return questions.retailer_country;
  }
  if (requiredMissing.has('product') || requiredMissing.has('issue_description')) {
    return questions.product_issue;
  }
  if (requiredMissing.has('desired_resolution')) {
    return questions.resolution;
  }
  const hasPurchaseContext = Boolean(customerCase.purchase_date || customerCase.order_number || customerCase.proof_of_purchase);
  if (!hasPurchaseContext && !customerCase.purchase_context_answered) {
    return questions.purchase;
  }
  return null;
}

export function refreshCaseQuestions(customerCase) {
  const missingInformation = assessMissingInformation(customerCase);
  const question = buildClarifyingQuestion(customerCase, missingInformation);
  const purchaseQuestion = (QUESTIONS[customerCase.language] || QUESTIONS.English).purchase;
  const hasRequiredMissing = missingInformation.some((item) => item.required_to_draft);
  const caseStatus = question || hasRequiredMissing ? 'needs_clarification' : 'ready_for_analysis';
  return {
    ...customerCase,
    missing_information: missingInformation,
    purchase_context_question_asked: customerCase.purchase_context_question_asked || question === purchaseQuestion,
    case_status: caseStatus,
    updated_at: new Date().toISOString(),
    next_question: question
  };
}

export function normalizeClarificationAnswer(value) {
  const answer = typeof value === 'string' ? value.trim() : '';
  if (!answer) return { ok: false, error: 'Provide an answer to the clarification question.' };
  if (answer.length > CLARIFICATION_MAX_LENGTH) {
    return { ok: false, error: `Keep the clarification under ${CLARIFICATION_MAX_LENGTH} characters.` };
  }
  return { ok: true, answer };
}
