import { tr } from "../../i18n/T";
import * as Yup from "yup";
import { parseTime } from "./helpers";

export const timeValidationSchema = ({
  required = true,
  futureOrNow = false,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .matches(
      /^([01]\d|2[0-3]):([0-5]\d)$/,
      messages.format || (() => tr("Invalid time format (HH:MM)")),
    )
    .test("is-valid-time", messages.invalid || (() => tr("Invalid time")), (val) => {
      if (!val) return true;
      const parts = val.split(":");
      if (parts.length !== 2) return false;
      const [h, m] = parts.map(Number);
      return (
        Number.isInteger(h) &&
        Number.isInteger(m) &&
        h >= 0 &&
        h <= 23 &&
        m >= 0 &&
        m <= 59
      );
    })
    .transform((val) => (val === "" ? null : val));

  if (futureOrNow) {
    schema = schema.test(
      "is-future-or-now",
      messages.futureOrNow || (() => tr("Time must be now or in the future")),
      (val) => {
        if (!val) return true;
        const [h, m] = val.split(":").map(Number);
        const now = new Date();
        const inputDate = new Date();
        inputDate.setHours(h, m, 0, 0);
        return inputDate >= now;
      },
    );
  }

  if (required) {
    schema = schema.required(messages.required || (() => tr("Time is required")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const timeRangeSchema = ({ optional = false, messages = {} } = {}) => {
  const timeValidation = Yup.string()
    .trim()
    .matches(
      /^([01]\d|2[0-3]):?([0-5]\d)$/,
      messages.invalid || (() => tr("Time must be in HH:mm format (e.g., 08:30).")),
    );

  let schema = Yup.object({
    start_time: timeValidation,
    end_time: timeValidation.test(
      "is-after-start",
      messages.afterStart || (() => tr("End time must be after the start time.")),
      function (value) {
        const { start_time } = this.parent;

        // If optional, and both fields are empty, validation passes
        if (optional && !start_time && !value) {
          return true;
        }

        // If one field is present, both must be valid for comparison
        if (start_time && !value) {
          return this.createError({
            message: messages.requiredEnd || (() => tr("End time is required.")),
          });
        }
        if (!start_time && value) {
          return this.createError({
            message: messages.requiredStart || (() => tr("Start time is required.")),
          });
        }

        // Normal comparison
        const startTimeInMinutes = parseTime(start_time);
        const endTimeInMinutes = parseTime(value);

        if (startTimeInMinutes === null || endTimeInMinutes === null) {
          // This case should be caught by the .matches() test
          return true;
        }

        return endTimeInMinutes > startTimeInMinutes;
      },
    ),
  });

  if (optional) {
    schema = schema.nullable();
    schema.fields.start_time = schema.fields.start_time.nullable();
    schema.fields.end_time = schema.fields.end_time.nullable();
  } else {
    schema.fields.start_time = schema.fields.start_time.required(
      messages.requiredStart || (() => tr("Start time is required.")),
    );
    schema.fields.end_time = schema.fields.end_time.required(
      messages.requiredEnd || (() => tr("End time is required.")),
    );
  }

  return schema;
};
