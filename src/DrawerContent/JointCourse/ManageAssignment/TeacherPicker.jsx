import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useRef, useState } from "react";
import SearchInput from "../../../components/FormComponents/InputComponents/SearchInput";
import Button from "../../../components/Buttons/Button";
import { matchesTeacher } from "../../../utils/jointCourse/teacherAssignment";
import TeacherAvatar from "./TeacherAvatar";
import TeacherOption from "./TeacherOption";
import T, { tr } from "../../../i18n/T";

const reveal = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1 },
  exit: { height: 0, opacity: 0 },
  transition: { duration: 0.18, ease: "easeInOut" },
};

function GroupLabel({ children, count }) {
  return (
    <span className="font-size-xs fw-semibold text-uppercase text-iron-500">
      {children} <span className="fw-normal">· {count}</span>
    </span>
  );
}

/**
 * Step 2: choose who teaches the course. The current teacher is shown as context, not as an option. Eligible
 * teachers are a radio group (arrow keys move between them); teachers who can't be assigned are folded away
 * with the reason for each.
 */
function TeacherPicker({ teachers, course, selectedId, onSelect, replacing }) {
  const [query, setQuery] = useState("");
  const [showIneligible, setShowIneligible] = useState(false);
  const listRef = useRef(null);
  const trimmed = query.trim();
  const specialtyCount = course?.specialties?.length ?? 0;

  const { eligible, ineligible } = useMemo(() => {
    const matching = teachers.filter((teacher) => !teacher.is_current && matchesTeacher(teacher, trimmed));
    return {
      eligible: matching.filter((teacher) => teacher.eligible),
      ineligible: matching.filter((teacher) => !teacher.eligible),
    };
  }, [teachers, trimmed]);

  // Arrow keys move through the eligible teachers and select, as in a native radio group.
  const moveFocus = (event) => {
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const options = [...(listRef.current?.querySelectorAll("[data-teacher-option]") ?? [])];
    const index = options.indexOf(event.currentTarget);
    const next = options[(index + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length];
    next?.focus();
    next?.click();
  };

  const nothing = eligible.length === 0 && ineligible.length === 0;

  return (
    <section className="d-flex flex-column gap-3" aria-label={tr("Choose a teacher")}>
      <div className="d-flex flex-column gap-1">
        <span className="fw-semibold font-size-md">
          {replacing ? tr("Who should teach it instead?") : tr("Who should teach this course?")}
        </span>
        <span className="text-iron-500">
          {course?.code ? `${course.code} · ` : ""}
          {course?.title}
          {specialtyCount > 0 && ` · ${tr("{{count}} specialties", { count: specialtyCount })}`}
        </span>
        {replacing && (
          <span className="d-flex flex-row align-items-center gap-2 mt-1 text-iron-500 font-size-xs">
            <TeacherAvatar teacher={replacing} size="sm" />
            <span>
              <T>Currently taught by</T> <span className="fw-medium text-iron-700">{replacing.name}</span>
            </span>
          </span>
        )}
      </div>

      <SearchInput value={query} onChange={setQuery} placeholder={tr("Search by name or username")} />

      {nothing ? (
        <div className="d-flex flex-column align-items-center gap-1 text-center py-4">
          <span className="fw-semibold">
            {trimmed ? tr("No teacher matches “{{query}}”", { query: trimmed }) : tr("No other teachers in this school yet")}
          </span>
          {trimmed && (
            <Button variant="link" onClick={() => setQuery("")}>
              <T>Clear search</T>
            </Button>
          )}
        </div>
      ) : (
        <>
          <div className="d-flex flex-column gap-2">
            <GroupLabel count={eligible.length}><T>Can teach it</T></GroupLabel>
            {eligible.length === 0 ? (
              <span className="text-iron-500 font-size-xs">
                {trimmed
                  ? tr("No eligible teacher matches this search.")
                  : tr("No teacher has a teaching preference for this course's specialties yet. Add one from Teacher Specialty, then come back.")}
              </span>
            ) : (
              <ul ref={listRef} className="d-flex flex-column gap-1 m-0 p-0" role="radiogroup" aria-label={tr("Eligible teachers")}>
                {eligible.map((teacher, index) => (
                  <TeacherOption
                    key={teacher.id}
                    teacher={teacher}
                    selected={teacher.id === selectedId}
                    onSelect={onSelect}
                    specialtyCount={specialtyCount}
                    onKeyDown={moveFocus}
                    // With nothing selected yet, the first teacher is the one Tab reaches.
                    focusable={!selectedId && index === 0}
                  />
                ))}
              </ul>
            )}
          </div>

          {ineligible.length > 0 && (
            <div className="d-flex flex-column gap-2">
              <button
                type="button"
                className="d-flex flex-row align-items-center gap-1 border-0 transparent-bg p-0 text-start"
                onClick={() => setShowIneligible((value) => !value)}
                aria-expanded={showIneligible}
              >
                <GroupLabel count={ineligible.length}><T>Can't be assigned</T></GroupLabel>
                <ChevronDown size={14} className={`text-iron-500 transition-3s ${showIneligible ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence initial={false}>
                {showIneligible && (
                  <motion.ul className="d-flex flex-column gap-1 m-0 p-0" style={{ overflow: "hidden" }} {...reveal}>
                    {ineligible.map((teacher) => (
                      <TeacherOption key={teacher.id} teacher={teacher} selected={false} onSelect={onSelect} specialtyCount={specialtyCount} />
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default TeacherPicker;
