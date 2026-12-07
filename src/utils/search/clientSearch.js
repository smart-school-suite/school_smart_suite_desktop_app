/**
 * Client-side search helpers: filter a list that is already loaded in
 * memory, without asking the API.
 *
 * Matching rules:
 * - case-insensitive and accent-insensitive ("eleve" matches "Élève")
 * - the query is split into words, and every word must appear somewhere in
 *   the searchable text, in any order ("math 2" matches "Mathematics Level 2")
 * - an empty query matches everything
 */

/** Lower-case a value and strip accents so it can be compared loosely. */
export const normalizeSearchText = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Split a query into normalized words, ignoring extra spaces. */
export const toSearchTerms = (query) =>
  normalizeSearchText(query).split(/\s+/).filter(Boolean);

/**
 * Read a key from an item. A key is a property name, a dotted path
 * ("student.first_name") or a function (item) => value.
 */
const readKey = (item, key) => {
  if (typeof key === "function") return key(item);
  return String(key)
    .split(".")
    .reduce((value, part) => (value == null ? value : value[part]), item);
};

/**
 * The text an item is searched by. With no keys, the item itself is used
 * (handy for arrays of strings).
 */
export const getSearchText = (item, keys) => {
  if (!keys || keys.length === 0) return normalizeSearchText(item);
  return keys
    .map((key) => readKey(item, key))
    .flat()
    .filter((value) => value != null && value !== "")
    .map(normalizeSearchText)
    .join(" ");
};

/** Whether one item matches the query. */
export const matchesSearch = (item, query, keys) => {
  const terms = toSearchTerms(query);
  if (terms.length === 0) return true;
  const text = getSearchText(item, keys);
  return terms.every((term) => text.includes(term));
};

/**
 * Filter a list by a query.
 *
 *   filterBySearch(columns, "first name", ["headerName", "colId"])
 *   filterBySearch(["Yes", "No"], "y")
 */
export const filterBySearch = (items = [], query, keys) => {
  const terms = toSearchTerms(query);
  if (terms.length === 0) return items;
  return items.filter((item) => {
    const text = getSearchText(item, keys);
    return terms.every((term) => text.includes(term));
  });
};
