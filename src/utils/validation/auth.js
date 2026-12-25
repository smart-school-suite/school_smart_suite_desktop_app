import { tr } from "../../i18n/T";
import * as Yup from "yup";

export const passwordSchema = ({ min = 8, messages = {} } = {}) => {
  return Yup.string()
    .required(messages.required || (() => tr("Password is required.")))
    .min(
      min,
      messages.min || (() => tr("Password must be at least {{min}} characters long.", { min })),
    );
};

export const activationCodeSchema = ({
  required = true,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .uppercase()
    // Matches 3 letters, a hyphen, then 8 alphanumeric chars
    .matches(
      /^[A-Z]{3}-[A-Z0-9]{8}$/,
      messages.format || (() => tr("Invalid format. Expected: XXX-XXXXXXXX")),
    )
    .transform((val) => (val === "" ? null : val));

  if (required) {
    schema = schema.required(
      messages.required || (() => tr("Activation code is required")),
    );
  } else {
    schema = schema.nullable();
  }

  return schema;
};
