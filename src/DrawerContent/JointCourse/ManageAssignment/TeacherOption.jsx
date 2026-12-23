import { AlertTriangle, CircleCheck, Circle } from "lucide-react";
import { isHighWorkload, workloadLabel } from "../../../utils/jointCourse/teacherAssignment";
import TeacherAvatar from "./TeacherAvatar";
import { tr } from "../../../i18n/T";

const qualificationTitle = (qualification) =>
  [qualification.name, qualification.pivot?.field_of_study].filter(Boolean).join(" · ");

/**
 * One teacher in the picker, as a compact row: who they are, their qualifications, how many of the course's
 * specialties they teach and their current load. Teachers who can't be assigned show why instead.
 */
function TeacherOption({ teacher, selected, onSelect, specialtyCount, onKeyDown, focusable = false }) {
  const qualifications = Array.isArray(teacher.qualification) ? teacher.qualification : [];
  const eligible = teacher.eligible && !teacher.is_current;
  const heavy = isHighWorkload(teacher.course_count);
  const shown = qualifications.slice(0, 2);
  const hidden = qualifications.slice(2);

  const details = (
    <div className="d-flex flex-column overflow-hidden flex-grow-1" style={{ minWidth: 0 }}>
      <div className="d-flex flex-row align-items-baseline gap-1 overflow-hidden">
        <span className="fw-semibold text-truncate">{teacher.name}</span>
        {teacher.username && <span className="font-size-xs text-iron-500 text-truncate">@{teacher.username}</span>}
      </div>
      {eligible ? (
        <div className="d-flex flex-row flex-wrap align-items-center gap-1 font-size-xs text-iron-500">
          {specialtyCount > 0 && (
            <span>
              {teacher.matching_specialty_count === specialtyCount
                ? tr("Teaches all {{count}} specialties", { count: specialtyCount })
                : tr("Teaches {{count}} of {{total}} specialties", { count: teacher.matching_specialty_count, total: specialtyCount })}
            </span>
          )}
          {qualifications.length > 0 && (
            <>
              <span aria-hidden="true">·</span>
              {shown.map((qualification) => (
                <span key={qualification.id} className="teacher-qualification-chip" title={qualificationTitle(qualification)}>
                  {qualification.abbreviation || qualification.name}
                </span>
              ))}
              {hidden.length > 0 && (
                <span className="teacher-qualification-more" title={hidden.map(qualificationTitle).join("\n")}>
                  +{hidden.length}
                </span>
              )}
            </>
          )}
        </div>
      ) : (
        <span className="font-size-xs text-iron-500">{teacher.ineligible_reason}</span>
      )}
    </div>
  );

  if (!eligible) {
    return (
      <li className="semester-choice semester-choice--taken d-flex flex-row align-items-center gap-2 rounded-3 border p-2 list-unstyled">
        <TeacherAvatar teacher={teacher} />
        {details}
      </li>
    );
  }

  return (
    <li className="list-unstyled">
      <button
        type="button"
        role="radio"
        aria-checked={selected}
        tabIndex={selected || focusable ? 0 : -1}
        data-teacher-option
        className={`semester-choice w-100 text-start d-flex flex-row align-items-center gap-2 rounded-3 border p-2 ${
          selected ? "semester-choice--selected" : ""
        }`}
        onClick={() => onSelect(teacher.id)}
        onKeyDown={onKeyDown}
      >
        {selected ? (
          <CircleCheck size={18} className="text-primary-500 flex-shrink-0" />
        ) : (
          <Circle size={18} strokeWidth={1.5} className="text-iron-400 flex-shrink-0" />
        )}
        <TeacherAvatar teacher={teacher} />
        {details}
        <span
          className={`d-flex align-items-center gap-1 font-size-xs text-nowrap flex-shrink-0 ${heavy ? "text-old-lace-700 fw-medium" : "text-iron-500"}`}
          title={heavy ? tr("Heavy workload. You can still assign them.") : undefined}
        >
          {heavy && <AlertTriangle size={12} />}
          {workloadLabel(teacher.course_count)}
        </span>
      </button>
    </li>
  );
}

export default TeacherOption;
