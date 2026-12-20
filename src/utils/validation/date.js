import { tr } from "../../i18n/T";
import * as Yup from "yup";
import { formatBoundDate, isValidMySQLDate } from "./helpers";

/**
 * min / max (optional): { date: "YYYY-MM-DD", reason } inclusive limits; the
 * message explains which limit was broken and why.
 */
export const dateValidationSchema = ({
  required = true,
  futureOrToday = false,
  min = null,
  max = null,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .matches(
      /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
      messages.format || "Invalid date format (YYYY-MM-DD)",
    )
    .test(
      "is-valid-date",
      messages.invalid || "Invalid date",
      (val) => !val || isValidMySQLDate(val),
    )
    .transform((val) => (val === "" ? null : val));

  if (futureOrToday) {
    schema = schema.test(
      "is-future-or-today",
      messages.futureOrToday || "Date must be today or in the future",
      (val) => {
        if (!val) return true; // let required handle emptiness
        if (!isValidMySQLDate(val)) return false;

        const today = new Date();
        today.setHours(0, 0, 0, 0); // reset time

        const inputDate = new Date(val);
        return inputDate >= today;
      },
    );
  }

  if (min?.date) {
    schema = schema.test(
      "is-on-or-after-min",
      messages.min || (() => (min.reason
          ? tr("Must be on or after {{date}}: {{reason}}.", { date: min.date, reason: min.reason })
          : tr("Must be on or after {{date}}.", { date: min.date }))),
      (val) => !val || val >= min.date,
    );
  }

  if (max?.date) {
    schema = schema.test(
      "is-on-or-before-max",
      messages.max || (() => (max.reason
          ? tr("Must be on or before {{date}}: {{reason}}.", { date: max.date, reason: max.reason })
          : tr("Must be on or before {{date}}.", { date: max.date }))),
      (val) => !val || val <= max.date,
    );
  }

  if (required) {
    schema = schema.required(messages.required || "Date is required");
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const dateRangeValidationSchema = ({
  optional = false,
  futureOnly = false,
  minDate,
  maxDate,
  allowSameDay = true,
} = {}) => {
  const buildDateSchema = (label) => {
    let schema = Yup.string()
      .matches(
        /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/,
        "Invalid date format (YYYY-MM-DD)",
      )
      .test("is-valid-date", "Invalid date", (value) =>
        value ? isValidMySQLDate(value) : true,
      );

    if (!optional) {
      schema = schema.required(`${label} is required`);
    }

    if (futureOnly) {
      schema = schema.test(
        "is-today-or-future",
        `${label} must be today or a future date`,
        (value) => {
          if (!value || !isValidMySQLDate(value)) return true;
          const today = new Date();
          today.setHours(0, 0, 0, 0);
          const inputDate = new Date(value);
          return inputDate >= today;
        },
      );
    }

    if (minDate) {
      schema = schema.test(
        "is-on-or-after-min",
        `${label} must be on or after ${formatBoundDate(minDate)}`,
        (value) => !value || !isValidMySQLDate(value) || value >= minDate,
      );
    }

    if (maxDate) {
      schema = schema.test(
        "is-on-or-before-max",
        `${label} must be on or before ${formatBoundDate(maxDate)}`,
        (value) => !value || !isValidMySQLDate(value) || value <= maxDate,
      );
    }

    return schema;
  };

  return Yup.object().shape({
    start_date: buildDateSchema("Start date"),
    end_date: buildDateSchema("End date").test(
      "is-after-start",
      "End date must be after start date",
      function (value) {
        const { start_date } = this.parent;
        // Only validate if both fields are filled and valid
        if (
          !value ||
          !start_date ||
          !isValidMySQLDate(value) ||
          !isValidMySQLDate(start_date)
        ) {
          return true;
        }
        return allowSameDay
          ? new Date(value) >= new Date(start_date)
          : new Date(value) > new Date(start_date);
      },
    ),
  });
};
