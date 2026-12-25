import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import EmptyState from "../../components/errors/EmptyState";
import { NotFoundError } from "../../components/errors/Error";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useGetExamResultProgress } from "../../hooks/examResult/useGetExamEvaluationProgress";
import { assetUrl } from "../../utils/assets";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
import { ExamResultHeader } from "./ExamPublicationDetails";

const TABS = [
  { key: "not_evaluated_students", get label() { return tr("Not evaluated"); }, count: "total_not_evaluated" },
  { key: "evaluated_students", get label() { return tr("Evaluated"); }, count: "total_evaluated" },
];

/** Search shows once a list is long enough to need it. */
const SEARCH_FROM = 6;

const matches = (student, words) =>
  words.every((word) =>
    [student?.name, student?.first_name, student?.last_name, student?.username, student?.matricule]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(word),
  );

function StudentRow({ student, evaluated }) {
  const secondary = [student?.username && `@${student.username}`, student?.matricule].filter(Boolean).join(" · ");
  return (
    <div className="d-flex flex-row align-items-center gap-2 py-2 border-top">
      <ProfileAvatar
        src={[assetUrl(student?.profile_picture), student?.profile_picture_url]}
        initials={getInitials(student?.first_name, student?.last_name, student?.name)}
        size="2rem"
      />
      <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
        <span className="fw-semibold text-truncate" title={student?.name}>
          {student?.name ?? tr("Student")}
        </span>
        {secondary && <span className="font-size-xs text-iron-500 text-truncate">{secondary}</span>}
      </div>
      <span className={`font-size-xs flex-shrink-0 ${evaluated ? "text-fern-600" : "text-iron-500"}`}>
        {evaluated ? tr("Evaluated") : tr("Waiting")}
      </span>
    </div>
  );
}

/** How far an exam's evaluation has got, and which candidates are still waiting. */
function ExamEvaluationDetails({ drawerData, handleClose }) {
  const exam = drawerData ?? {};
  const { data, isLoading, error } = useGetExamResultProgress(exam.id);
  const progress = data?.data;
  const summary = progress?.summary ?? {};
  const [chosenTab, setTab] = useState(null);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 250);

  // Open on whoever still needs evaluating, or on the evaluated list when no one does.
  const tab = chosenTab ?? (summary.total_not_evaluated === 0 ? "evaluated_students" : "not_evaluated_students");
  const students = useMemo(() => (Array.isArray(progress?.[tab]) ? progress[tab] : []), [progress, tab]);
  const visible = useMemo(() => {
    const words = debouncedSearch.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? students.filter((student) => matches(student, words)) : students;
  }, [students, debouncedSearch]);
  const percent = Math.round(summary.evaluated_percentage ?? 0);

  const renderList = () => {
    if (students.length === 0) {
      const waiting = tab === "not_evaluated_students";
      return (
        <EmptyState
          mascot="empty"
          height="14rem"
          mascotHeight="6rem"
          title={waiting ? tr("Everyone is evaluated") : tr("No one evaluated yet")}
          description={
            waiting
              ? tr("Every candidate has recorded exam scores.")
              : tr("No exam scores have been recorded for this exam yet.")
          }
        />
      );
    }
    if (visible.length === 0) {
      return (
        <EmptyState
          mascot="notFound"
          height="12rem"
          mascotHeight="5rem"
          title={tr("No matching candidates")}
          description={tr("No candidate's name, username or matricule matches your search.")}
          actions={
            <Button variant="secondary" icon={SearchX} onClick={() => setSearch("")}>
              <T>Clear search</T>
            </Button>
          }
        />
      );
    }
    return visible.map((student, index) => (
      <StudentRow key={student?.id ?? index} student={student} evaluated={tab === "evaluated_students"} />
    ));
  };

  return (
    <>
      <div className="font-size-sm d-flex flex-column gap-3 pt-2 px-2 pb-2 flex-shrink-0">
        <ExamResultHeader exam={exam} />
        {isLoading ? (
          <RectangleSkeleton height="4rem" />
        ) : (
          !error && (
            <>
              <div className="d-flex flex-column gap-1">
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <span className="text-iron-500">
                    {summary.total_evaluated ?? 0} / {summary.total_candidates ?? 0} <T>candidates evaluated</T>
                  </span>
                  <span className={`fw-semibold tabular-nums ${percent === 100 ? "text-fern-600" : ""}`}>{percent}%</span>
                </div>
                <div className="rounded-pill bg-iron-100" style={{ height: "0.25rem" }}>
                  <div className="rounded-pill primary-background h-100" style={{ width: `${percent}%` }} />
                </div>
              </div>
              <div className="d-flex flex-row gap-2" role="tablist" aria-label={tr("Candidates")}>
                {TABS.map((item) => {
                  const selected = tab === item.key;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setTab(item.key);
                        setSearch("");
                      }}
                      className={`rounded-pill px-2 py-1 font-size-xs border transition-all duration-200 ${
                        selected ? "border-primary-300 bg-primary-50 text-primary-600 fw-medium" : "bg-transparent text-iron-500 hover-bg-iron-50"
                      }`}
                    >
                      {tr(item.label)} · {summary[item.count] ?? 0}
                    </button>
                  );
                })}
              </div>
            </>
          )
        )}
      </div>

      <div className="drawer-content px-2 font-size-sm" style={{ paddingBottom: "4rem" }}>
        {isLoading ? (
          <div className="d-flex flex-column gap-2 pt-2">
            {[...Array(5)].map((_, index) => (
              <RectangleSkeleton key={index} height="2.5rem" />
            ))}
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column">
            {students.length >= SEARCH_FROM && (
              <div className="pb-2">
                <SearchInput
                  placeholder={tr("Search by name, username or matricule")}
                  value={search}
                  onChange={(value) => setSearch(value ?? "")}
                  enableShortcut={false}
                />
              </div>
            )}
            {renderList()}
          </div>
        )}
      </div>

      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="var(--bs-border-color)" thickness={0.5} />
          <div className="d-flex flex-row align-items-center p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ExamEvaluationDetails;
