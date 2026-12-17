/**
 * Query keys for resit fees, in one place so every mutation refreshes what
 * the screens read. Mutations used to invalidate ["studentResits"] and
 * ["resitTransactions"] while the lists are cached under ["student-resits"]
 * and ["resit-transactions"], so the tables kept showing stale rows.
 */
export const resitFeeKeys = {
  /** All resits with their fees (GET student-resit/student-resits). */
  list: ["student-resits"],
  /** Prefix of every resit details query. */
  details: ["studentResit"],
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
 * Money moved (a payment, reversal or deleted transaction): amount paid,
 * balance and status change on the resits, and the transactions list
 * changes. Resit details are refreshed for the resits named (all of them
 * when a reversal or deletion doesn't say which resit it hit); details of
 * removed transactions are dropped, since they no longer exist.
 */
export const invalidateResitPayments = (
  queryClient,
  { resitIds = [], removedTransactionIds = [] } = {},
) => {
  const ids = [].concat(resitIds ?? []).filter(Boolean);
  queryClient.invalidateQueries({ queryKey: resitFeeKeys.list });
  queryClient.invalidateQueries({ queryKey: resitFeeKeys.transactions });
  if (ids.length > 0) {
    ids.forEach((id) => queryClient.invalidateQueries({ queryKey: resitFeeKeys.detail(id) }));
  } else {
    queryClient.invalidateQueries({ queryKey: resitFeeKeys.details });
  }
  [].concat(removedTransactionIds ?? [])
    .filter(Boolean)
    .forEach((id) => queryClient.removeQueries({ queryKey: resitFeeKeys.transaction(id) }));
};

/** Ids of the transactions in a bulk body: { transactionIds: [{ transaction_id }] }. */
export const bulkTransactionIds = (variables) =>
  (variables?.transactionIds ?? []).map((row) => row?.transaction_id).filter(Boolean);
