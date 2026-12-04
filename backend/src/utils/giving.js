const defaults = require("../config/givingDefaults");

function accountFrom(details) {
  return {
    bankName: details.bankName,
    accountName: details.accountName,
    accountNumber: details.accountNumber,
    currency: details.currency,
    logoUrl: details.logoUrl || "",
  };
}

function normalizeGiving(giving) {
  if (!giving) {
    const fallback = {
      ...defaults,
      approvedChannels: [...defaults.approvedChannels],
    };
    return { ...fallback, accounts: [accountFrom(fallback)] };
  }

  const data = typeof giving.toObject === "function" ? giving.toObject() : { ...giving };
  if (!Array.isArray(data.accounts) || data.accounts.length === 0) {
    data.accounts = [accountFrom(data)];
  }
  return data;
}

module.exports = { normalizeGiving };
