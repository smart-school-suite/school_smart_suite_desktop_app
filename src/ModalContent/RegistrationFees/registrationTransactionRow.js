import { tr } from "../../i18n/T";
/** Second line of a registration fee payment row: academic year, else level. */
export const describeRegistrationTransaction = (transaction) =>
  transaction.school_year || transaction.level_name || tr("Registration fee");

/**
 * The selected transactions, whichever shape the page passed: the toolbar
 * button sends the array, the dropdown sends { selectedTransactions }.
 */
export const selectedFrom = (bulkData) =>
  Array.isArray(bulkData) ? bulkData : (bulkData?.selectedTransactions ?? []);
