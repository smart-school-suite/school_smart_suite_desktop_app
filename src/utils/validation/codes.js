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
      messages.min || `Course code must be at least ${min} characters long.`,
    )
    .max(
      max,
      messages.max || `Course code cannot be more than ${max} characters.`,
    )
    .matches(
      /^[A-Za-z0-9]+$/, // letters & numbers only, any order
      messages.invalid || "Course code can only contain letters and numbers.",
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || "Course code is required.");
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
    .min(min, messages.min || `Promo code must be at least ${min} characters.`)
    .max(max, messages.max || `Promo code cannot exceed ${max} characters.`)
    .matches(
      /^[A-Z0-9]*$/,
      messages.invalid || "Promo code can only contain letters and numbers.",
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(messages.required || "Please enter a promo code.");
  } else {
    schema = schema.nullable();
  }

  return schema;
};
