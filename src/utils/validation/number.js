import { tr } from "../../i18n/T";
import * as Yup from "yup";

export const numberSchema = ({
  min = 0,
  max = 1000,
  required = true,
  integerOnly = false,
  messages = {},
} = {}) => {
  let schema = Yup.number()
    .transform((value, originalValue) => {
      if (typeof originalValue === "string") {
        const trimmed = originalValue.trim();

        if (trimmed === "") return undefined;
        if (!/^-?\d+(\.\d+)?$/.test(trimmed)) return NaN;

        const num = Number(trimmed);
        if (!isFinite(num)) return NaN;

        return num;
      }
      return isNaN(value) ? undefined : value;
    })
    .typeError(messages.typeError || (() => tr("Value must be a valid number")))
    .min(min, messages.min || (() => tr("Number must be at least {{min}}", { min })))
    .max(max, messages.max || (() => tr("Number must be at most {{max}}", { max })));

  if (integerOnly) {
    schema = schema.test(
      "is-integer",
      messages.integer || (() => tr("Value must be an integer")),
      (val) => val == null || Number.isInteger(val),
    );
  }

  if (required) {
    schema = schema.required(messages.required || (() => tr("Number is required")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};
