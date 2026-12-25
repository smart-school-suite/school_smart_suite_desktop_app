import { tr } from "../../i18n/T";
import * as Yup from "yup";
import { isValidMySQLDateTime } from "./helpers";

export const dateTimeValidationSchema = ({
  required = true,
  futureOrToday = false,
  messages = {},
} = {}) => {
  let schema = Yup.string()
    .trim()
    .matches(
      /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]) ([01]\d|2[0-3]):([0-5]\d)$/,
      messages.format || (() => tr("Invalid format (YYYY-MM-DD HH:MM)")),
    )
    .test(
      "is-valid-datetime",
      messages.invalid || (() => tr("Invalid date/time")),
      (val) => !val || isValidMySQLDateTime(val),
    )
    .transform((val) => (val === "" ? null : val));

  if (futureOrToday) {
    schema = schema.test(
      "is-future-or-today",
      messages.futureOrToday || (() => tr("Date and time must be in the future or today")),
      (val) => {
        if (!val) return true;
        if (!isValidMySQLDateTime(val)) return false;
        const now = new Date();
        const input = new Date(val.replace(" ", "T"));
        return input >= now;
      },
    );
  }

  if (required) {
    schema = schema.required(messages.required || (() => tr("Date and time is required")));
  } else {
    schema = schema.nullable();
  }

  return schema;
};

export const dateTimeRangeValidationSchema = ({
  required = true,
  futureOrNow = false,
  allowPast = true,
  messages = {},
} = {}) => {
  const {
    startRequired = "Start date & time is required",
    endRequired = "End date & time is required",
    invalidFormat = "Invalid date & time format (YYYY-MM-DD HH:MM)",
    endAfterStart = "End must be after start date & time",
    startInFuture = "Start must be now or in the future",
    endInFuture = "End must be now or in the future",
  } = messages;

  const formatRegex = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/;

  let start_date = Yup.string().trim().matches(formatRegex, invalidFormat);

  let end_date = Yup.string().trim().matches(formatRegex, invalidFormat);

  if (required) {
    start_date = start_date.required(startRequired);
    end_date = end_date.required(endRequired);
  } else {
    start_date = start_date.nullable();
    end_date = end_date.nullable();
  }

  if (futureOrNow) {
    const now = new Date();
    start_date = start_date.test(
      "future-or-now-start",
      startInFuture,
      (value) => !value || new Date(value) >= now,
    );
    end_date = end_date.test(
      "future-or-now-end",
      endInFuture,
      (value) => !value || new Date(value) >= now,
    );
  }

  if (!allowPast) {
    const now = new Date();
    start_date = start_date.test(
      "no-past-start",
      () => tr("Start date cannot be in the past"),
      (value) => !value || new Date(value) >= now,
    );
    end_date = end_date.test(
      "no-past-end",
      () => tr("End date cannot be in the past"),
      (value) => !value || new Date(value) >= now,
    );
  }

  end_date = end_date.test("is-after-start", endAfterStart, function (value) {
    const { start_date } = this.parent;
    if (!start_date || !value) return true;
    return new Date(value) > new Date(start_date);
  });

  return Yup.object().shape({ start_date, end_date });
};
