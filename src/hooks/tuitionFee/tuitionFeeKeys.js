/**
 * Every query that shows tuition fee money. A payment, reversal or delete
 * changes the fee balance, the transaction list and the paid/debtor lists,
 * so they are refreshed together.
 */
export const TUITION_FEE_QUERY_PREFIXES = [
  ["tuitionFees"],
  ["tuitionFeeDetails"],
  ["tuitionFeeTransactions"],
  ["tuitionFeeTransaction"],
  ["tuitionFeeDebtors"],
  ["feesPaid"],
];

export function invalidateTuitionFeeQueries(queryClient) {
  TUITION_FEE_QUERY_PREFIXES.forEach((queryKey) =>
    queryClient.invalidateQueries({ queryKey }),
  );
}
