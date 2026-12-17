import { Sparkles } from "lucide-react";

/*
 * One-tap completions under an email field:
 * - empty field and a known name: "jane.doe@gmail.com", ...
 * - "jane": "@gmail.com", "@icloud.com", ... (the school's domains first)
 * - "jane@g": the domains that start with "g"
 * Nothing once the address ends with one of the domains.
 */

const slug = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");

export function emailSuggestions(value, domains, { firstName, lastName, max = 4 } = {}) {
  const text = String(value ?? "").trim().toLowerCase();
  const list = domains.filter(Boolean);
  if (!text) {
    const local = [slug(firstName), slug(lastName)].filter(Boolean).join(".");
    if (!slug(firstName)) return [];
    return list.slice(0, 3).map((domain) => ({ value: `${local}@${domain}`, label: `${local}@${domain}` }));
  }
  const [local, typed = null] = text.split("@");
  if (!local || text.split("@").length > 2) return [];
  if (typed === null) {
    return list.slice(0, max).map((domain) => ({ value: `${local}@${domain}`, label: `@${domain}` }));
  }
  if (list.includes(typed)) return [];
  return list
    .filter((domain) => domain.startsWith(typed))
    .slice(0, max)
    .map((domain) => ({ value: `${local}@${domain}`, label: `@${domain}` }));
}

function EmailSuggestions({ value, domains = [], firstName, lastName, onPick }) {
  const items = emailSuggestions(value, domains, { firstName, lastName });
  if (!items.length) return null;
  return (
    <div className="d-flex flex-wrap align-items-center gap-1">
      <Sparkles size={13} strokeWidth={1.75} className="text-primary-500 flex-shrink-0" />
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          className="semester-choice rounded-pill border px-2 py-1 font-size-xs"
          onClick={() => onPick(item.value)}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
}
export default EmailSuggestions;
