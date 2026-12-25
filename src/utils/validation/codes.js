import { tr } from "../../i18n/T";
import * as Yup from "yup";

export const courseCodeSchema = ({
  min = 4,
  max = 10,
  required = true,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .min(
      min,
      messages.min || (() => tr("Course code must be at least {{min}} characters long.", { min })),
    )
    .max(
      max,
      messages.max || (() => tr("Course code cannot be more than {{max}} characters.", { max })),
    )
    .matches(
      /^[A-Za-z0-9]+$/, // letters & numbers only, any order
      messages.invalid || (() => tr("Course code can only contain letters and numbers.")),
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || (() => tr("Course code is required.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const promoCodeSchema = ({
  min = 3,
  max = 20,
  required = false,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .uppercase()
    .min(min, messages.min || (() => tr("Promo code must be at least {{min}} characters.", { min })))
    .max(max, messages.max || (() => tr("Promo code cannot exceed {{max}} characters.", { max })))
    .matches(
      /^[A-Z0-9]*$/,
      messages.invalid || (() => tr("Promo code can only contain letters and numbers.")),
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || (() => tr("Please enter a promo code.")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};
