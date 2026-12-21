import { EXAM_TYPE_LABEL } from "@/constants";
import { tr } from "../../i18n/T";

const nameOf = (category) => category?.grade_title || category?.title || "—";

/** The categories a bulk action will change, capped so the dialog stays small. */
export default function CategoryList({ categories = [], max = 5 }) {
  if (categories.length === 0) return null;
  const shown = categories.slice(0, max);
  const more = categories.length - shown.length;
  return (
    <ul className="list-unstyled m-0 d-flex flex-column gap-1 p-2 border rounded-3">
      {shown.map((category) => (
        <li key={category.id} className="d-flex flex-row align-items-center justify-content-between gap-2">
          <span className="fw-medium text-truncate" style={{ color: "var(--text-primary, inherit)" }}>{nameOf(category)}</span>
          {category.exam_type && <small className="text-muted flex-shrink-0">{tr(EXAM_TYPE_LABEL[category.exam_type] ?? category.exam_type)}</small>}
        </li>
      ))}
      {more > 0 && <li className="text-muted">{tr("+{{n}} more", { n: more })}</li>}
    </ul>
  );
}

export { nameOf };
