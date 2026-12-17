/**
 * Queries that show school expenses. Changing an expense also changes the
 * expense count on its category, so the category list is refreshed too.
 */
export function invalidateSchoolExpenseQueries(queryClient, { expenseIds = [] } = {}) {
  queryClient.invalidateQueries({ queryKey: ["schoolExpenses"] });
  queryClient.invalidateQueries({ queryKey: ["expensesCategories"] });
  expenseIds.forEach((id) => queryClient.removeQueries({ queryKey: ["expense", id] }));
}
