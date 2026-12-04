const defaults = require("../config/siteConfigDefaults");

function isObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeSiteConfig(value) {
  const config = isObject(value) ? value : {};
  const contact = isObject(config.contact) ? config.contact : {};
  const social = isObject(config.social) ? config.social : {};

  return {
    contact: {
      email: contact.email ?? defaults.contact.email,
      phoneNumbers: Array.isArray(contact.phoneNumbers)
        ? contact.phoneNumbers
        : [...defaults.contact.phoneNumbers],
    },
    social: {
      instagram: social.instagram ?? defaults.social.instagram,
      facebook: social.facebook ?? defaults.social.facebook,
      telegram: social.telegram ?? defaults.social.telegram,
    },
  };
}

module.exports = { normalizeSiteConfig };
