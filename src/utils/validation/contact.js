import { tr } from "../../i18n/T";
import * as Yup from "yup";

export const phoneValidationSchema = (options) => {
  const {
    optional = false,
    prefixes = ["6"],
    length = 9,
    errorMessage,
  } = options || {};

  const prefixPattern = prefixes.map((p) => `(?:${p})`).join("|");
  const finalRegex = new RegExp(
    `^(${prefixPattern})\\d{${length - prefixes[0].length}}$`,
  );

  const defaultErrorMessage = () =>
    tr("Phone number must start with one of {{prefixes}} and be {{length}} digits long.", {
      prefixes: prefixes.map((p) => `'${p}'`).join(", "),
      length,
    });

  let schema = Yup.string().matches(
    finalRegex,
    errorMessage || defaultErrorMessage,
  );

  if (!optional) {
    schema = schema.required(() => tr("Phone number is required."));
  } else {
    schema = schema.notRequired();
  }

  return schema;
};

export const emailValidationSchema = ({
  required = true,
  disposableDomains = ["mailinator.com", "tempmail.com", "guerrillamail.com"],
  blacklistedDomains = ["example.com", "test.com"],
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .transform((val) => (val ? val.trim().toLowerCase() : val)) // sanitize
    .email(
      messages.email || (() => tr("Please enter a valid email address (e.g., user@domain.com).")),
    )
    .max(254, messages.max || (() => tr("Email address must be less than 255 characters.")))
    .matches(
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
      messages.format || (() => tr("The email address format is invalid.")),
    )
    .test(
      "no-ip-address-domain",
      messages.ip || (() => tr("Email domain cannot be an IP address.")),
      (value) => {
        if (!value) return true;
        const domain = value.split("@")[1];
        return !/^\[?\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\]?$/.test(domain);
      },
    )
    .test(
      "no-temp-domains",
      messages.temp || (() => tr("Disposable email addresses are not allowed.")),
      (value) => {
        if (!value) return true;
        const domain = value.split("@")[1];
        return !disposableDomains.includes(domain);
      },
    )
    .test(
      "no-blacklist",
      messages.blacklist || (() => tr("This email domain is restricted. Please use another email.")),
      (value) => {
        if (!value) return true;
        const domain = value.split("@")[1];
        return !blacklistedDomains.includes(domain);
      },
    )
    .test(
      "no-leading-trailing-dot",
      messages.dot || (() => tr("Email cannot start or end with a dot.")),
      (value) => {
        if (!value) return true;
        return !value.startsWith(".") && !value.endsWith(".");
      },
    )
    .test(
      "no-consecutive-dots",
      messages.dots || (() => tr("Email cannot contain consecutive dots.")),
      (value) => {
        if (!value) return true;
        return !/\.\./.test(value);
      },
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || (() => tr("Email address is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const addressSchema = ({
  min = 3,
  max = 255,
  required = true,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .min(
      min,
      messages.min || (() => tr("Address must be at least {{min}} characters long.", { min }))
    )
    .max(max, messages.max || (() => tr("Address cannot be more than {{max}} characters.", { max })))
    .test(
      "valid-address",
      messages.invalid || (() => tr("Please enter a valid address using only letters, numbers, and common punctuation (e.g., #, -, ., ',', /).")),
      (value) => {
        if (value === null || value === undefined || value === "") return true;
        
        // Uses Unicode property escapes (/u flag) to support:
        // - \p{L}: International letters (accents, diacritics)
        // - \p{N}: Numbers
        // - Common address symbols: #, ', ", &, (, ), ,, ., -, /
        return /^[\p{L}\p{N}\s.,\-\/#&'"()]+$/u.test(value);
      }
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || (() => tr("Address is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const urlSchema = (optional = false) => {
  let schema = Yup.string().trim();

  if (optional) {
    schema = schema.nullable().notRequired();
  } else {
    schema = schema.required(() => tr("URL is required."));
  }

  schema = schema
    .url(() => tr("Must be a valid URL."))
    .test("is-secure-protocol", () => tr("URL must use http:// or https://"), (value) => {
      if (!value) return true;
      return value.startsWith("http://") || value.startsWith("https://");
    })
    .max(2048, () => tr("URL is too long. Maximum length is 2048 characters."));

  return schema;
};
