import { BookOpen } from "lucide-react";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { Card, CloseFooter, DetailsSkeleton, HeaderCard, Section, hasText } from "../../components/Details/DrawerParts";
import { useGetCourseDetails } from "../../hooks/course/useGetCourseDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { CourseTypes, ExamsSection, ScheduleSection, TeachersSection, hoursLabel, levelLabel } from "./CourseParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/** A course: what it is, which specialty takes it, who can teach it, and how it is used. */
function CourseDetails({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetCourseDetails(drawerData?.id);
  const course = data?.data ?? {};
  const overview = course.overview ?? {};
  const specialty = course.course_specialty?.specialty;
  const level = specialty?.level;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 3, 3, 4]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={BookOpen}
              title={course.course_title}
              subtitle={[course.course_code, specialty?.specialty_name, level?.name].filter(Boolean).join(" · ")}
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

            <Section title={tr("Taken by")}>
              <Card padded>
                <Row label={tr("Specialty")}>{specialty?.specialty_name ?? "—"}</Row>
                <Row label={tr("Department")}>{specialty?.department?.department_name ?? "—"}</Row>
                <Row label={tr("Level")}>{levelLabel(level) || "—"}</Row>
              </Card>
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

export default CourseDetails;
