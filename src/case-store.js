export function createCaseStore() {
  const records = new Map();

  return {
    create(customerCase) {
      records.set(customerCase.id, structuredClone(customerCase));
      return structuredClone(customerCase);
    },
    get(id) {
      const customerCase = records.get(id);
      return customerCase ? structuredClone(customerCase) : null;
    },
    update(id, customerCase) {
      if (!records.has(id)) return null;
      records.set(id, structuredClone(customerCase));
      return structuredClone(customerCase);
    },
    has(id) {
      return records.has(id);
    }
  };
}
