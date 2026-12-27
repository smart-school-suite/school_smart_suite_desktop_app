import { Users } from "lucide-react";
import { useMemo, useState } from "react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { useGetStudents } from "../../hooks/student/useGetStudent";
import { useGetStudentBatchDetails } from "../../hooks/studentBatch/useGetBatchDetails";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const PREVIEW_COUNT = 6;

const studentName = (student) =>
  student?.name || [student?.first_name, student?.last_name].filter(Boolean).join(" ");

const programmeOf = (student) =>
  [student?.specialty?.specialty_name, student?.specialty?.level?.name].filter(Boolean).join(" · ");

const hasText = (html) => Boolean(String(html ?? "").replace(/<[^>]*>/g, "").trim());

function Fact({ label, value, last = false }) {
  return (
    <div
      className={`d-flex flex-column gap-1 p-2 flex-grow-1 overflow-hidden ${last ? "" : "border-end"}`}
      style={{ flexBasis: 0 }}
    >
      <span className="font-size-xs text-iron-500">{label}</span>
      <span className="font-size-sm fw-semibold text-truncate">{value ?? "—"}</span>
    </div>
  );
}

function Section({ title, aside, children }) {
  return (
    <section className="d-flex flex-column gap-2">
      <div className="d-flex flex-row align-items-center justify-content-between">
        <span className={SECTION_HEADING_CLASS}>{title}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}

function ProgrammeRow({ label, count, total, last }) {
  const percent = total ? Math.round((count / total) * 100) : 0;
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2">
        <span className="text-truncate">{label}</span>
        <span className="font-size-xs text-iron-500 flex-shrink-0">
          <span className="fw-semibold text-iron-800">{count}</span> · {percent}%
        </span>
      </div>
      <div className="rounded-pill overflow-hidden bg-iron-100" style={{ height: 4 }}>
        <div className="h-100 rounded-pill primary-background" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function StudentItem({ student, last }) {
  const name = studentName(student);
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <ProfileAvatar
        src={[assetUrl(student.current_avatar?.object_key), student.current_avatar?.url]}
        initials={getInitials(student.first_name, student.last_name, name)}
        size="2.25rem"
        alt={name || ""}
      />
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">{name || "—"}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[student.matricule, programmeOf(student)].filter(Boolean).join(" · ") || tr("Student")}
        </span>
      </div>
      {student.status && <Badge status={student.status} />}
    </div>
  );
}

function DetailsSkeleton() {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="border rounded-3 d-flex flex-column gap-2 p-2">
        <div className="d-flex flex-row align-items-center gap-2">
          <RectangleSkeleton width="3.25rem" height="3.25rem" />
          <div className="d-flex flex-column gap-2 flex-grow-1">
            <RectangleSkeleton width="40%" height="0.9rem" />
            <RectangleSkeleton width="25%" height="0.7rem" />
          </div>
        </div>
        <RectangleSkeleton width="100%" height="2.5rem" />
      </div>
      {[2, 3, 4, 2].map((rows, section) => (
        <div key={section} className="d-flex flex-column gap-2">
          <RectangleSkeleton width="20%" height="0.7rem" />
          <div className="border rounded-3 d-flex flex-column gap-2 p-2">
            {[...Array(rows)].map((_, index) => (
              <RectangleSkeleton key={index} width="100%" height="0.9rem" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function BatchDetails({ handleClose, drawerData }) {
  const { id: batchId } = drawerData ?? {};
  const { data, isLoading, error } = useGetStudentBatchDetails(batchId);
  const { data: studentsData, isLoading: studentsLoading } = useGetStudents();
  const [showAll, setShowAll] = useState(false);
  const batch = data?.data ?? {};

  const students = useMemo(
    () =>
      (studentsData?.data ?? [])
        .filter((student) => student.student_batch_id === batchId || student.student_batch?.id === batchId)
        .sort((a, b) => studentName(a).localeCompare(studentName(b))),
    [studentsData, batchId],
  );

  const programmes = useMemo(() => {
    const counts = new Map();
    students.forEach((student) => {
      const label = programmeOf(student) || tr("No specialty");
      counts.set(label, (counts.get(label) ?? 0) + 1);
    });
    return [...counts.entries()].map(([label, count]) => ({ label, count })).sort((a, b) => b.count - a.count);
  }, [students]);

  const specialtyCount = new Set(students.map((student) => student.specialty?.id).filter(Boolean)).size;
  const activeCount = students.filter((student) => student.status === "active").length;
  const shown = showAll ? students : students.slice(0, PREVIEW_COUNT);

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <section className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center gap-2 p-2">
                <span
                  className="d-grid flex-shrink-0 rounded-3 bg-primary-100 text-primary-600"
                  style={{ width: "3.25rem", height: "3.25rem", placeItems: "center" }}
                  aria-hidden="true"
                >
                  <Users size={22} strokeWidth={1.75} />
                </span>
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="fs-6 fw-semibold text-truncate">{batch.name || "—"}</span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {tr("Student batch · created {{date}}", { date: formatDate(batch.created_at, DAY) })}
                  </span>
                </div>
                {batch.status && <Badge status={batch.status} />}
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Students")} value={studentsLoading ? "…" : students.length} />
                <Fact label={tr("Active")} value={studentsLoading ? "…" : activeCount} />
                <Fact label={tr("Specialties")} value={studentsLoading ? "…" : specialtyCount} last />
              </div>
            </section>

            <Section title={tr("Description")}>
              <div className="border rounded-3 p-2">
                {hasText(batch.description) ? (
                  <RichTextContent content={batch.description} />
                ) : (
                  <span className="text-iron-500"><T>No description was added for this batch.</T></span>
                )}
              </div>
            </Section>

            {programmes.length > 0 && (
              <Section title={tr("By specialty")}>
                <div className="border rounded-3 d-flex flex-column">
                  {programmes.map((programme, index) => (
                    <ProgrammeRow
                      key={programme.label}
                      label={programme.label}
                      count={programme.count}
                      total={students.length}
                      last={index === programmes.length - 1}
                    />
                  ))}
                </div>
              </Section>
            )}

            <Section
              title={tr("Students")}
              aside={students.length > 0 && <span className="font-size-xs text-iron-500">{students.length}</span>}
            >
              {studentsLoading ? (
                <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                  {[...Array(3)].map((_, index) => (
                    <RectangleSkeleton key={index} width="100%" height="2.25rem" />
                  ))}
                </div>
              ) : students.length ? (
                <div className="border rounded-3 d-flex flex-column">
                  {shown.map((student, index) => (
                    <StudentItem
                      key={student.id}
                      student={student}
                      last={index === shown.length - 1 && students.length <= PREVIEW_COUNT}
                    />
                  ))}
                  {students.length > PREVIEW_COUNT && (
                    <button
                      type="button"
                      className="border-0 bg-transparent p-2 font-size-xs fw-medium text-primary-600 hover-bg-iron-50 rounded-bottom-3"
                      onClick={() => setShowAll((value) => !value)}
                    >
                      {showAll
                        ? tr("Show fewer")
                        : tr("Show all {{count}} students", { count: students.length })}
                    </button>
                  )}
                </div>
              ) : (
                <span className="border rounded-3 p-2 text-iron-500">
                  <T>No current students are in this batch yet.</T>
                </span>
              )}
            </Section>

            <Section title={tr("History")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Created")}>{formatDate(batch.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(batch.updated_at)}</Row>
              </div>
            </Section>
          </div>
        )}
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-end w-100 p-2 border-top">
          <Button variant="ghost" onClick={() => handleClose?.()}>
            <T>Close</T>
          </Button>
        </div>
      </div>
    </>
  );
}
export default BatchDetails;
