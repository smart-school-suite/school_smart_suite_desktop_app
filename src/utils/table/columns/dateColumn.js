// utils/table/columns/dateColumn.js

import { format } from "date-fns";
import { baseColumn } from "./baseColumn";

// "2008-05-14" is a calendar day: read it as local midnight. new Date() would
// read it as UTC midnight and show the day before west of Greenwich.
const toDate = (value) => {
  const day = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value));
  return day ? new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])) : new Date(value);
};

export const dateColumn = ({
  format: dateFormat = "dd MMM yyyy",
  raw = false,
  valueFormatter,
  ...options
} = {}) =>
  baseColumn({
    filter: "agDateColumnFilter",
    cellDataType: "dateString",
    cellStyle: {
      display: "flex",
      justifyContent: "start",
      alignItems: "center",
      height: "100%",
      zIndex: "-1",
    },
    valueFormatter:
      valueFormatter ||
      ((params) => {
        const { value } = params;

        if (!value) return "";

        if (raw) {
          return value;
        }

        try {
          return format(toDate(value), dateFormat);
        } catch {
          return value;
        }
      }),

    ...options,
  });
