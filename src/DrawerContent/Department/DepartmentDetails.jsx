import { Building2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  HeaderCard,
  Section,
  hasText,
} from "../../components/Details/DrawerParts";
import { useGetDepartmentDetails } from "../../hooks/department/useGetDepartmentDetails";
import { useGetSpecialties } from "../../hooks/specialty/useGetSpecialties";
import { useGetStudents } from "../../hooks/student/useGetStudent";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const PREVIEW_COUNT = 6;

function SpecialtyItem({ specialty, students, totalStudents, last }) {
  const percent = totalStudents ? Math.round((students / totalStudents) * 100) : 0;
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-row align-items-center gap-2">
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="fw-semibold text-truncate">{specialty.specialty_name || "—"}</span>
          <span className="font-size-xs text-iron-500 text-truncate">
            {[specialty.level?.name, tr("{{count}} students", { count: students }), totalStudents ? `${percent}%` : null].filter(Boolean).join(" · ")}
          </span>
        </div>
        {specialty.status && <Badge status={specialty.status} />}
      </div>
      <div className="rounded-pill overflow-hidden bg-iron-100" style={{ height: 4 }}>
        <div className="h-100 rounded-pill primary-background" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

function DepartmentDetails({ handleClose, drawerData }) {
  const departmentId = drawerData?.id;
  const { data, isLoading, error } = useGetDepartmentDetails(departmentId);
  const { data: specialtiesData, isLoading: specialtiesLoading } = useGetSpecialties();
  const { data: studentsData, isLoading: studentsLoading } = useGetStudents();
  const [showAll, setShowAll] = useState(false);
  const department = data?.data ?? {};

  const specialties = useMemo(
    () =>
      (Array.isArray(specialtiesData?.data) ? specialtiesData.data : []).filter(
        (specialty) => specialty.department_id === departmentId || specialty.department?.id === departmentId,
      ),
    [specialtiesData, departmentId],
  );

  const studentsBySpecialty = useMemo(() => {
    const ids = new Set(specialties.map((specialty) => specialty.id));
    const counts = new Map();
    (studentsData?.data ?? []).forEach((student) => {
      const specialtyId = student.specialty_id ?? student.specialty?.id;
      if (ids.has(specialtyId)) counts.set(specialtyId, (counts.get(specialtyId) ?? 0) + 1);
    });
    return counts;
  }, [studentsData, specialties]);

  const ranked = useMemo(
    () =>
      [...specialties].sort(
        (a, b) =>
          (studentsBySpecialty.get(b.id) ?? 0) - (studentsBySpecialty.get(a.id) ?? 0) ||
          String(a.specialty_name ?? "").localeCompare(String(b.specialty_name ?? "")),
      ),
    [specialties, studentsBySpecialty],
  );

  const totalStudents = [...studentsBySpecialty.values()].reduce((sum, value) => sum + value, 0);
  const levelCount = new Set(specialties.map((specialty) => specialty.level?.id ?? specialty.level_id).filter(Boolean)).size;
  const activeSpecialties = specialties.filter((specialty) => specialty.status === "active").length;
  const loadingLists = specialtiesLoading || studentsLoading;
  const shown = showAll ? ranked : ranked.slice(0, PREVIEW_COUNT);
  const pending = (value) => (loadingLists ? "…" : value);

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
              icon={Building2}
              title={department.department_name}
              subtitle={tr("Department · created {{date}}", { date: formatDate(department.created_at, DAY) })}
              badge={department.status && <Badge status={department.status} />}
              facts={[
                { label: tr("Specialties"), value: pending(specialties.length) },
                { label: tr("Students"), value: pending(totalStudents) },
                { label: tr("Levels"), value: pending(levelCount) },
              ]}
            />

            <Section title={tr("Description")}>
              <Card padded>
                {hasText(department.description) ? (
                  <RichTextContent content={department.description} />
                ) : (
                  <span className="text-iron-500"><T>No description was added for this department.</T></span>
                )}
              </Card>
            </Section>

            <Section
              title={tr("Specialties")}
              aside={
                specialties.length > 0 && (
                  <span className="font-size-xs text-iron-500">
                    {tr("{{active}} of {{total}} active", { active: activeSpecialties, total: specialties.length })}
                  </span>
                )
              }
            >
              {loadingLists ? (
                <Card padded>
                  {[...Array(3)].map((_, index) => (
                    <RectangleSkeleton key={index} width="100%" height="2.25rem" />
                  ))}
                </Card>
              ) : ranked.length ? (
                <Card>
                  {shown.map((specialty, index) => (
                    <SpecialtyItem
                      key={specialty.id}
                      specialty={specialty}
                      students={studentsBySpecialty.get(specialty.id) ?? 0}
                      totalStudents={totalStudents}
                      last={index === shown.length - 1 && ranked.length <= PREVIEW_COUNT}
                    />
                  ))}
                  {ranked.length > PREVIEW_COUNT && (
                    <button
                      type="button"
                      className="border-0 bg-transparent p-2 font-size-xs fw-medium text-primary-600 hover-bg-iron-50 rounded-bottom-3"
                      onClick={() => setShowAll((value) => !value)}
                    >
                      {showAll ? tr("Show fewer") : tr("Show all {{count}} specialties", { count: ranked.length })}
                    </button>
                  )}
                </Card>
              ) : (
                <EmptyLine><T>No specialties belong to this department yet.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("History")}>
              <Card padded>
                <Row label={tr("Created")}>{formatDate(department.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(department.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default DepartmentDetails;
