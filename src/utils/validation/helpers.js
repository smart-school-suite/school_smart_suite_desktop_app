import { format, isValid, parseISO } from "date-fns";

export const isValidMySQLDate = (value) => {
  if (!value) return false;

  const regex = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
  if (!regex.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);

  if (year < 1000 || year > 9999) return false;
  if (month < 1 || month > 12) return false;

  const daysInMonth = new Date(year, month, 0).getDate();
  return day >= 1 && day <= daysInMonth;
};

export function isValidMySQLDateTime(val) {
  if (!val) return false;
  const regex =
    /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01]) ([01]\d|2[0-3]):([0-5]\d)$/;
  if (!regex.test(val)) return false;

  const [datePart, timePart] = val.split(" ");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const date = new Date(year, month - 1, day, hour, minute);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day &&
    date.getHours() === hour &&
    date.getMinutes() === minute
  );
}

export const sanitizeInput = (value, removeEmojis = true) => {
  if (!value) return value;

  let cleaned = value
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[\x00-\x1F\x7F]/g, "");

  if (removeEmojis) {
    cleaned = cleaned.replace(
      /([\u2700-\u27BF]|[\uE000-\uF8FF]|[\uD83C-\uDBFF\uDC00-\uDFFF]|[\uFE0F])/g,
      "",
    );
  }

  return cleaned;
};

export const parseTime = (time) => {
  if (
    !time ||
    typeof time !== "string" ||
    !/^([01]\d|2[0-3]):?([0-5]\d)$/.test(time)
  ) {
    return null;
  }
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

export const formatBoundDate = (value) => {
  const date = parseISO(value);
  return isValid(date) ? format(date, "d MMM yyyy") : value;
};
