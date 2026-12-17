/**
 * Query keys for resit fees, in one place so every mutation refreshes what
 * the screens read. Mutations used to invalidate ["studentResits"] and
 * ["resitTransactions"] while the lists are cached under ["student-resits"]
 * and ["resit-transactions"], so the tables kept showing stale rows.
 */
export const resitFeeKeys = {
  /** All resits with their fees (GET student-resit/student-resits). */
  list: ["student-resits"],
  detail: (resitId) => ["studentResit", resitId],
  transactions: ["resit-transactions"],
  transaction: (transactionId) => ["resitTransaction", transactionId],
};

/** A resit changed (scores, deletion): refresh the list and its details. */
export const invalidateResits = (queryClient, resitIds = []) => {
  queryClient.invalidateQueries({ queryKey: resitFeeKeys.list });
  [].concat(resitIds ?? [])
    .filter(Boolean)
    .forEach((resitId) => queryClient.invalidateQueries({ queryKey: resitFeeKeys.detail(resitId) }));
};

/**
 * Money moved (a payment, reversal or deleted transaction): balances and
 * statuses change on both sides, so refresh resits and transactions.
 */
export const invalidateResitPayments = (queryClient, { resitIds = [], transactionIds = [] } = {}) => {
  invalidateResits(queryClient, resitIds);
  queryClient.invalidateQueries({ queryKey: resitFeeKeys.transactions });
  [].concat(transactionIds ?? [])
    .filter(Boolean)
    .forEach((id) => queryClient.removeQueries({ queryKey: resitFeeKeys.transaction(id) }));
};
