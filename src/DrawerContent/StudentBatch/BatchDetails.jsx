import { Users } from "lucide-react";
import { useMemo, useState } from "react";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { useGetStudents } from "../../hooks/student/useGetStudent";
import { useGetStudentBatchDetails } from "../../hooks/studentBatch/useGetBatchDetails";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { assetUrl } from "../../utils/assets";
import { CloseFooter, DetailsSkeleton, EmptyLine, HeaderCard, Section, ShareRow, hasText } from "../../components/Details/DrawerParts";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const PREVIEW_COUNT = 6;

const studentName = (student) =>
  student?.name || [student?.first_name, student?.last_name].filter(Boolean).join(" ");

const programmeOf = (student) =>
  [student?.specialty?.specialty_name, student?.specialty?.level?.name].filter(Boolean).join(" · ");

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
            <HeaderCard
              icon={Users}
              title={batch.name}
              subtitle={tr("Student batch · created {{date}}", { date: formatDate(batch.created_at, DAY) })}
              badge={batch.status && <Badge status={batch.status} />}
              facts={[
                { label: tr("Students"), value: studentsLoading ? "…" : students.length },
                { label: tr("Active"), value: studentsLoading ? "…" : activeCount },
                { label: tr("Specialties"), value: studentsLoading ? "…" : specialtyCount },
              ]}
            />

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
                    <ShareRow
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
                <EmptyLine><T>No current students are in this batch yet.</T></EmptyLine>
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
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default BatchDetails;
