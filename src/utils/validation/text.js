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
