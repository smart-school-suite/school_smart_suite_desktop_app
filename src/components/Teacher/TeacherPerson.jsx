import TeacherAvatar from "../Card/TeacherAvatar";
import { tr } from "../../i18n/T";

/**
 * Who someone is, for making sure it is the right person: name, e-mail,
 * qualifications and the school's branches they work in.
 */
export default function TeacherPerson({ teacher, children }) {
  const branches = (teacher.branches ?? []).map((branch) => branch.name);
  const studies = (teacher.qualifications ?? [])
    .map((item) => [item.abbreviation || item.name, item.field_of_study].filter(Boolean).join(" "))
    .filter(Boolean);
  return (
    <div className="d-flex flex-row align-items-center gap-2 w-100" style={{ minWidth: 0 }}>
      <TeacherAvatar teacher={teacher} />
      <div className="d-flex flex-column flex-grow-1 text-start" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate">{teacher.name}</span>
        <span className="font-size-xs text-iron-500 text-truncate">{teacher.email}</span>
        {studies.length > 0 && (
          <span className="font-size-xs text-iron-500 text-truncate" title={studies.join(", ")}>{studies.join(", ")}</span>
        )}
        {branches.length > 0 && (
          <span className="font-size-xs text-iron-600 text-truncate" title={branches.join(", ")}>
            {tr("Works in {{branches}}", { branches: branches.join(", ") })}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
