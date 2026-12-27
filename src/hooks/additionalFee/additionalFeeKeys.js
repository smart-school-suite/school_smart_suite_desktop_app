/**
 * Query keys for additional fees, in one place so every mutation refreshes
 * what the screens actually read. Mutations used to invalidate
 * ["additionalFees"] while the list is cached under ["additional-fees"], so
 * the table kept showing stale fees after billing, paying or deleting.
 */
export const additionalFeeKeys = {
  /** The student additional fees list (GET additional-fees). */
  list: ["additional-fees"],
  detail: (feeId) => ["additionalFee", feeId],
  transactions: ["additionalFeeTransactions"],
  transaction: (transactionId) => ["additionalFeetransaction", transactionId],
  categories: ["additionalFeeCategories"],
  /** Under the categories key, so a category change refreshes its details too. */
  categoryDetail: (categoryId) => ["additionalFeeCategories", "detail", categoryId],
};

/**
 * A fee was billed, changed, paid or deleted: refresh the student fees
 * list and the details of the fees named.
 */
export const invalidateAdditionalFees = (queryClient, feeIds = []) => {
  queryClient.invalidateQueries({ queryKey: additionalFeeKeys.list });
  // A category's details sum what was billed and paid under it.
  queryClient.invalidateQueries({ queryKey: ["additionalFeeCategories", "detail"] });
  [].concat(feeIds ?? [])
    .filter(Boolean)
    .forEach((feeId) => queryClient.invalidateQueries({ queryKey: additionalFeeKeys.detail(feeId) }));
};

/**
 * Money moved (a payment, reversal or deleted transaction): fees and their
 * balances change too, so refresh both sides.
 */
export const invalidateAdditionalFeePayments = (queryClient, { feeIds = [], transactionIds = [] } = {}) => {
  invalidateAdditionalFees(queryClient, feeIds);
  queryClient.invalidateQueries({ queryKey: additionalFeeKeys.transactions });
  [].concat(transactionIds ?? [])
    .filter(Boolean)
    .forEach((id) => queryClient.invalidateQueries({ queryKey: additionalFeeKeys.transaction(id) }));
};

/** A category changed: its title shows on every fee, so refresh those too. */
export const invalidateAdditionalFeeCategories = (queryClient) => {
  queryClient.invalidateQueries({ queryKey: additionalFeeKeys.categories });
  queryClient.invalidateQueries({ queryKey: additionalFeeKeys.list });
};
