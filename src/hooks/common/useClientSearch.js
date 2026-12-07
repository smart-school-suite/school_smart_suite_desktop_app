import { useMemo, useState } from "react";
import { filterBySearch } from "../../utils/search/clientSearch";
import { useDebounce } from "./useDebounce";

/**
 * Search a list that is already loaded, on the client.
 *
 * Pair it with <SearchInput>:
 *
 *   const search = useClientSearch(columns, { keys: ["headerName", "colId"] });
 *
 *   <SearchInput value={search.query} onChange={search.setQuery} />
 *   {search.results.map(...)}
 *
 * Options:
 * - keys: what to search by: property names, dotted paths
 *   ("student.first_name") or functions (item) => value. Leave it out for
 *   arrays of strings.
 * - initialQuery: the starting query.
 * - debounce: wait this many ms after typing stops before filtering; use it
 *   for long lists. Defaults to 0 (filter as you type).
 *
 * Returns { query, setQuery, clear, results, total, matched, isSearching }.
 */
export function useClientSearch(
  items = [],
  { keys, initialQuery = "", debounce = 0 } = {},
) {
  const [query, setQuery] = useState(initialQuery);
  const debouncedQuery = useDebounce(query, debounce);
  const activeQuery = debounce > 0 ? debouncedQuery : query;

  // Keys are usually an inline array, so compare them by content rather
  // than identity to avoid filtering again on every render.
  const keysSignature = (keys ?? [])
    .map((key) => (typeof key === "function" ? key.toString() : key))
    .join("|");

  const results = useMemo(
    () => filterBySearch(items, activeQuery, keys),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, activeQuery, keysSignature],
  );

  return {
    query,
    setQuery,
    clear: () => setQuery(""),
    results,
    total: items.length,
    matched: results.length,
    isSearching: activeQuery.trim() !== "",
  };
}

export default useClientSearch;
