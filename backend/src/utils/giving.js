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
    return { ...defaults, accounts: [accountFrom(defaults)] };
  }

  const data = typeof giving.toObject === "function" ? giving.toObject() : { ...giving };
  delete data.approvedChannels;
  if (!Array.isArray(data.accounts) || data.accounts.length === 0) {
    data.accounts = [accountFrom(data)];
  }
  return data;
}

module.exports = { normalizeGiving };
