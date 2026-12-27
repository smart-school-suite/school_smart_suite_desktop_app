import { BookCopy } from "lucide-react";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { Card, CloseFooter, DetailsSkeleton, EmptyLine, HeaderCard, Section, hasText } from "../../components/Details/DrawerParts";
import { useGetJointCourseDetails } from "../../hooks/jointCourse/useGetJointCourseDetail";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { CourseTypes, ExamsSection, ScheduleSection, TeachersSection, hoursLabel, levelLabel } from "../Course/CourseParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/** The specialties sharing the course, by department then specialty. */
const sortedSpecialties = (rows = []) =>
  [...rows]
    .map((row) => row.specialty)
    .filter(Boolean)
    .sort((a, b) =>
      `${a.department?.department_name ?? ""} ${a.specialty_name ?? ""}`.localeCompare(
        `${b.department?.department_name ?? ""} ${b.specialty_name ?? ""}`,
      ),
    );

/** A joint course: one course several specialties take together, taught once. */
function JointCourseDetails({ handleClose, drawerData }) {
  const { data, isLoading, error } = useGetJointCourseDetails(drawerData?.id);
  const course = data?.data ?? {};
  const overview = course.overview ?? {};
  const specialties = sortedSpecialties(course.course_specialties);
  const departments = new Set(specialties.map((specialty) => specialty.department?.id).filter(Boolean)).size;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 4, 3, 4]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={BookCopy}
              title={course.course_title}
              subtitle={[
                course.course_code,
                tr("Shared by {{count}} specialties", { count: specialties.length }),
                departments > 1 ? tr("{{count}} departments", { count: departments }) : null,
              ]
                .filter(Boolean)
                .join(" · ")}
              badge={course.status && <Badge status={course.status} />}
              facts={[
                { label: tr("Credits"), value: course.credit ?? "—" },
                { label: tr("Semester"), value: <span className="text-capitalize">{course.semester?.name ?? "—"}</span> },
                { label: tr("Per week"), value: hoursLabel(overview.schedule?.weekly_minutes) },
              ]}
            />

            <Section title={tr("About")}>
              <Card padded>
                <CourseTypes types={course.types} />
                {hasText(course.description) ? (
                  <RichTextContent content={course.description} />
                ) : (
                  <span className="text-iron-500"><T>No description.</T></span>
                )}
              </Card>
            </Section>

            <Section
              title={tr("Specialties taking it")}
              aside={specialties.length > 0 && <span className="font-size-xs text-iron-500">{specialties.length}</span>}
            >
              {specialties.length ? (
                <Card>
                  {specialties.map((specialty, index) => (
                    <div
                      key={specialty.id}
                      className={`d-flex flex-row align-items-center justify-content-between gap-2 p-2 ${index === specialties.length - 1 ? "" : "border-bottom"}`}
                    >
                      <div className="d-flex flex-column overflow-hidden">
                        <span className="fw-semibold text-truncate">{specialty.specialty_name}</span>
                        <span className="font-size-xs text-iron-500 text-truncate">{specialty.department?.department_name ?? "—"}</span>
                      </div>
                      <span className="font-size-xs text-iron-500 flex-shrink-0">
                        {levelLabel(specialty.level)}
                      </span>
                    </div>
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No specialty takes this course.</T></EmptyLine>
              )}
            </Section>

            <TeachersSection teachers={overview.teachers} />
            <ScheduleSection schedule={overview.schedule} />
            <ExamsSection exams={overview.exams} resitCount={overview.resit_count} />

            <Section title={tr("Record")}>
              <Card padded>
                <Row label={tr("Created")}>{formatDate(course.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(course.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}

export default JointCourseDetails;
