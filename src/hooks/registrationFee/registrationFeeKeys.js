/**
 * Query keys for registration fees, in one place so every payment, reversal
 * and deletion refreshes every screen that shows the money: the fees and
 * transactions tables and any open fee or transaction details.
 */
export const registrationFeeKeys = {
  /** All registration fees (GET registration-fees). */
  list: ["registrationFees"],
  /** Prefix of every fee details query. */
  details: ["registrationFee"],
  detail: (feeId) => ["registrationFee", feeId],
  transactions: ["registrationFeeTransactions"],
  /** Prefix of every transaction details query. */
  transactionDetails: ["registrationFeeTransaction"],
  transaction: (transactionId) => ["registrationFeeTransaction", transactionId],
};

/**
 * Money moved: amount paid, balance and status change on the fees, and the
 * transactions list changes. Fee details are refreshed for the fees named
 * (all of them when a reversal or deletion doesn't say which fee it hit);
 * details of removed transactions are dropped, since they no longer exist.
 */
export const invalidateRegistrationFeePayments = (
  queryClient,
  { feeIds = [], removedTransactionIds = [] } = {},
) => {
  const ids = [].concat(feeIds ?? []).filter(Boolean);
  queryClient.invalidateQueries({ queryKey: registrationFeeKeys.list });
  queryClient.invalidateQueries({ queryKey: registrationFeeKeys.transactions });
  if (ids.length > 0) {
    ids.forEach((id) => queryClient.invalidateQueries({ queryKey: registrationFeeKeys.detail(id) }));
  } else {
    queryClient.invalidateQueries({ queryKey: registrationFeeKeys.details });
  }
  [].concat(removedTransactionIds ?? [])
    .filter(Boolean)
    .forEach((id) => queryClient.removeQueries({ queryKey: registrationFeeKeys.transaction(id) }));
};

/** Ids of the transactions in a bulk body: { transactionIds: [{ transaction_id }] }. */
export const bulkTransactionIds = (variables) =>
  (variables?.transactionIds ?? []).map((row) => row?.transaction_id).filter(Boolean);
