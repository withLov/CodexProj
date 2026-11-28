const VERIFIED_ON = '2026-11-28';

/**
 * These are source-backed summaries for retrieval, not legal conclusions about a case.
 * Keep jurisdiction, source and verification date attached to every record.
 */
export const LEGAL_REFERENCES = [
  {
    id: 'at-vgg-10',
    retailer: null,
    country: 'Austria',
    category: 'consumer_law',
    policy_type: 'statutory_consumer_warranty_period',
    policy_content: 'VGG Section 10 addresses defects in consumer goods that are present at handover and appear within two years. The current text also contains special provisions for goods with digital elements and used goods. This period alone does not establish that a particular defect is covered or determine the available remedy.',
    source: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20011654&Paragraf=10',
    last_verified: VERIFIED_ON,
    notes: 'Current consolidated Austrian VGG text. The current section took effect on 2026-10-01. Check contract date, transaction scope and case facts before applying it.'
  },
  {
    id: 'at-vgg-12',
    retailer: null,
    country: 'Austria',
    category: 'consumer_law',
    policy_type: 'statutory_consumer_warranty_remedies',
    policy_content: 'VGG Section 12 generally places bringing goods into conformity first, with the consumer choosing repair or replacement subject to statutory limits. Price reduction or contract termination is available only in the circumstances listed in the section; termination is unavailable for a minor defect. The section does not guarantee a refund in an individual case.',
    source: 'https://www.ris.bka.gv.at/NormDokument.wxe?Abfrage=Bundesnormen&Gesetzesnummer=20011654&Paragraf=12',
    last_verified: VERIFIED_ON,
    notes: 'Current consolidated Austrian VGG text. A remedy depends on facts, statutory conditions and applicable transition rules.'
  },
  {
    id: 'de-bgb-437',
    retailer: null,
    country: 'Germany',
    category: 'consumer_law',
    policy_type: 'statutory_sale_of_goods_remedies',
    policy_content: 'BGB Section 437 lists buyer remedies for defective goods and cross-references the conditions in other sections, including cure, withdrawal, price reduction and damages. The cross-reference does not by itself establish that any remedy is available in a particular case.',
    source: 'https://www.gesetze-im-internet.de/bgb/__437.html',
    last_verified: VERIFIED_ON,
    notes: 'Official consolidated German Civil Code. Apply only after establishing the transaction, seller and defect facts.'
  },
  {
    id: 'de-bgb-439',
    retailer: null,
    country: 'Germany',
    category: 'consumer_law',
    policy_type: 'statutory_subsequent_performance',
    policy_content: 'BGB Section 439 describes subsequent performance, including repair or delivery of a non-defective item, and conditions and costs associated with that process. It does not alone establish a right to an immediate refund.',
    source: 'https://www.gesetze-im-internet.de/bgb/__439.html',
    last_verified: VERIFIED_ON,
    notes: 'Official consolidated German Civil Code. Other provisions and case facts can affect the result.'
  },
  {
    id: 'de-bgb-477',
    retailer: null,
    country: 'Germany',
    category: 'consumer_law',
    policy_type: 'statutory_burden_of_proof_presumption',
    policy_content: 'BGB Section 477 provides a rebuttable presumption for certain consumer goods defects that appear within one year after risk passes, subject to exceptions in the section. It is not a guarantee of a refund or other particular remedy.',
    source: 'https://www.gesetze-im-internet.de/bgb/__477.html',
    last_verified: VERIFIED_ON,
    notes: 'Official consolidated German Civil Code. The section has exceptions; verify contract and product circumstances.'
  }
];
