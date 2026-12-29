import { tr } from "../../i18n/T";
import * as Yup from "yup";
import { sanitizeInput } from "./helpers";

export const textareaSchema = ({
  min = 20,
  max = 500,
  required = true,
  allowEmojis = true, // Default to true
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .transform((value) => sanitizeInput(value?.trim() || "", !allowEmojis))
    .min(min, messages.min || (() => tr("Text must be at least {{min}} characters long.", { min })))
    .max(max, messages.max || (() => tr("Text must not exceed {{max}} characters.", { max })))
    // More permissive - allow most Unicode characters
    .matches(
      /^[\p{L}\p{N}\p{P}\p{Z}\p{S}]*$/u,
      messages.invalid || (() => tr("Text contains invalid characters.")),
    )
    .test(
      "no-scripts",
      messages.scripts || (() => tr("Text cannot contain scripts or HTML tags.")),
      (val) => !/<script|<\/script|<[^>]+>/i.test(val || ""),
    )
    .transform((value) => (value === "" ? null : value));

  if (required) {
    schema = schema.required(messages.required || (() => tr("This field is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const nameSchema = ({
  min = 2,
  max = 50,
  required = true,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .transform((value) => sanitizeInput(value?.trim() || "", true))
    .min(min, messages.min || (() => tr("Name must be at least {{min}} characters long.", { min })))
    .max(max, messages.max || (() => tr("Name must not exceed {{max}} characters.", { max })))
    .matches(
      /^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/u,
      messages.invalid || (() => tr("Name can only contain letters, spaces, apostrophes, and hyphens.")),
    )
    .test(
      "no-numbers",
      messages.noNumbers || (() => tr("Name cannot contain numbers.")),
      (val) => !/[0-9]/.test(val || ""),
    )
    .test(
      "no-html",
      messages.html || (() => tr("Name cannot contain HTML tags.")),
      (val) => !/<[^>]*>/g.test(val || ""),
    )
    .transform((value) => (value === "" ? null : value));

  if (required) {
    schema = schema.required(messages.required || (() => tr("This field is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

/**
 * Short free text such as a place ("Block B, Room 12", "Hall 2 - 1st floor"),
 * an organizer ("Class 3B / Science Dept.") or an event title ("Open Day
 * 2027!"): letters in any language, numbers and everyday punctuation. It must
 * have at least one letter or number, and no HTML.
 * `label` names the field in the default messages ("Location must ...").
 */
export const FREE_TEXT_PATTERN = /^[\p{L}\p{M}\p{N}\s.,\-–—/#&'’"()[\]:;!?+@°_*]+$/u;

export const freeTextSchema = ({
  label,
  min = 2,
  max = 150,
  required = true,
  messages = {},
} = {}) => {
  const field = label ?? tr("This field");
  let schema = Yup.string()
    .transform((value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : value))
    .min(min, messages.min || (() => tr("{{field}} must be at least {{min}} characters long.", { field, min })))
    .max(max, messages.max || (() => tr("{{field}} must not exceed {{max}} characters.", { field, max })))
    .test(
      "no-html",
      messages.html || (() => tr("{{field}} cannot contain HTML tags.", { field })),
      (val) => !/<[^>]*>/.test(val || ""),
    )
    .test(
      "allowed-characters",
      messages.invalid ||
        (() => tr("{{field}} can use letters, numbers, spaces and common punctuation (- / # & , . ' ( ) : ! ?).", { field })),
      (val) => !val || FREE_TEXT_PATTERN.test(val),
    )
    .test(
      "has-letter-or-number",
      messages.empty || (() => tr("{{field}} needs at least one letter or number.", { field })),
      (val) => !val || /[\p{L}\p{N}]/u.test(val),
    )
    .transform((value) => (value === "" ? null : value));

  if (required) {
    schema = schema.required(messages.required || (() => tr("{{field}} is required.", { field })));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const titleSchema = ({
  min = 3,
  max = 100,
  required = true,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .transform((value) => sanitizeInput(value?.trim() || "", true))
    .min(min, messages.min || (() => tr("Title must be at least {{min}} characters long.", { min })))
    .max(max, messages.max || (() => tr("Title must not exceed {{max}} characters.", { max })))
    .matches(
      /^[A-Za-z0-9À-ÖØ-öø-ÿ' &.,()\-–—:;/!?]+$/u,
      messages.invalid || (() => tr("Title can only contain letters, numbers, spaces, and common punctuation (& . , ( ) - : ; / ! ? ').")),
    )
    .test(
      "no-html",
      messages.html || (() => tr("Title cannot contain HTML tags.")),
      (val) => !/<[^>]*>/g.test(val || ""),
    )
    .test(
      "no-leading-trailing-symbols",
      messages.symbols || (() => tr("Title cannot start or end with punctuation.")),
      (val) => !val || /^[A-Za-z0-9À-ÖØ-öø-ÿ]/.test(val) && /[A-Za-z0-9À-ÖØ-öø-ÿ]$/.test(val),
    )
    .transform((value) => (value === "" ? null : value));

  if (required) {
    schema = schema.required(messages.required || (() => tr("This field is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};
