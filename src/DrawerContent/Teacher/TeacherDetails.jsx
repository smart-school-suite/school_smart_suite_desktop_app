import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import { Card, CloseFooter, DetailsSkeleton, EmptyLine, HeaderCard, Section } from "../../components/Details/DrawerParts";
import { useGetTeacherDetails } from "../../hooks/teacher/useGetTeacherDetails";
import { useGetTeacherBranches } from "../../hooks/teacher/useGetTeacherBranches";
import { assetUrl } from "../../utils/assets";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { daysLabel, hoursLabel, levelLabel } from "../Course/CourseParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const Chip = ({ children }) => (
  <span className="rounded-pill px-2 font-size-xs primary-background-50 color-primary">{children}</span>
);

/** A value or a muted "Not set". */
const orNotSet = (value) => (value ? value : <span className="text-iron-500">{tr("Not set")}</span>);

/** The school's branches the teacher works or worked in. Shown once there is more than this one. */
function TeacherBranches({ teacherId }) {
  const { data } = useGetTeacherBranches(teacherId);
  const branches = data?.data?.branches ?? [];
  if (branches.length < 2) return null;
  return (
    <Section title={tr("Branches")}>
      <Card padded>
        {branches.map((branch) => (
          <Row key={branch.school_branch_id} label={branch.is_current_branch ? tr("{{name}} (this branch)", { name: branch.name }) : branch.name}>
            {branch.status === "left"
              ? <span className="text-iron-500">{tr("Left on {{date}}", { date: formatDate(branch.left_at) })}</span>
              : <Badge status={branch.status} />}
          </Row>
        ))}
      </Card>
    </Section>
  );
}

/**
 * A teacher: who they are and how to reach them, what they teach and how
 * much of the week, their qualifications, availability and invigilation.
 */
function TeacherDetails({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetTeacherDetails(drawerData?.id);
  const teacher = data?.data ?? {};
  const overview = teacher.overview ?? {};
  const schedule = overview.schedule ?? {};
  const courses = overview.courses ?? [];
  const specialties = overview.specialties ?? [];
  const qualifications = teacher.qualifications ?? [];
  const levels = teacher.levels ?? [];
  const availability = overview.availability ?? {};
  const invigilation = overview.invigilation ?? {};
  const name = [teacher.first_name, teacher.last_name].filter(Boolean).join(" ") || teacher.name;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[3, 3, 4, 3]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              media={
                <ProfileAvatar
                  src={[assetUrl(overview.avatar)].filter(Boolean)}
                  initials={getInitials(teacher.first_name, teacher.last_name, teacher.name)}
                  size="3.25rem"
                  alt={name}
                />
              }
              title={name}
              subtitle={[teacher.username && `@${teacher.username}`, teacher.gender?.name].filter(Boolean).join(" · ")}
              badge={teacher.status && <Badge status={teacher.status} />}
              facts={[
                { label: tr("Courses"), value: courses.length },
                { label: tr("Specialties"), value: specialties.length },
                { label: tr("Per week"), value: hoursLabel(schedule.weekly_minutes) },
              ]}
            />

            <Section title={tr("Contact")}>
              <Card padded>
                <Row label={tr("E-mail")}>{orNotSet(teacher.email)}</Row>
                <Row label={tr("Phone")}>{orNotSet(teacher.phone)}</Row>
                <Row label={tr("Address")}>{orNotSet(teacher.address)}</Row>
              </Card>
            </Section>

            <Section
              title={tr("Can teach")}
              aside={courses.length > 0 && <span className="font-size-xs text-iron-500">{tr("{{count}} courses", { count: courses.length })}</span>}
            >
              {courses.length ? (
                <Card>
                  {courses.map((course, index) => (
                    <div
                      key={course.id}
                      className={`d-flex flex-row align-items-center justify-content-between gap-2 p-2 ${index === courses.length - 1 ? "" : "border-bottom"}`}
                    >
                      <div className="d-flex flex-column overflow-hidden">
                        <span className="fw-semibold text-truncate">{course.course_title}</span>
                        <span className="font-size-xs text-iron-500 text-truncate">
                          {[course.course_code, course.semester && <span key="s" className="text-capitalize">{course.semester}</span>]
                            .filter(Boolean)
                            .reduce((all, part, i) => (i ? [...all, " · ", part] : [part]), [])}
                        </span>
                      </div>
                      {course.credit != null && (
                        <span className="font-size-xs text-iron-500 flex-shrink-0">{tr("{{count}} credits", { count: course.credit })}</span>
                      )}
                    </div>
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No course chosen yet. The teacher picks the courses they can teach.</T></EmptyLine>
              )}
              {specialties.length > 0 && (
                <div className="d-flex flex-row flex-wrap align-items-center gap-1">
                  <span className="font-size-xs text-iron-500 me-1">{tr("Specialties")}</span>
                  {specialties.map((specialty) => (
                    <Chip key={specialty.id}>
                      {[specialty.specialty_name, specialty.level_name].filter(Boolean).join(" · ")}
                    </Chip>
                  ))}
                </div>
              )}
            </Section>

            <Section title={tr("Each week")}>
              {schedule.weekly_sessions ? (
                <Card padded>
                  <Row label={tr("Sessions")}>
                    {schedule.weekly_sessions}
                    {schedule.joint_sessions > 0 && (
                      <span className="text-iron-500"> · {tr("{{count}} joint", { count: schedule.joint_sessions })}</span>
                    )}
                  </Row>
                  <Row label={tr("Teaching time")}>{hoursLabel(schedule.weekly_minutes)}</Row>
                  <Row label={tr("Days")}>{daysLabel(schedule.days) || "—"}</Row>
                  <Row label={tr("Courses in the timetable")}>{schedule.course_count ?? 0}</Row>
                </Card>
              ) : (
                <EmptyLine><T>Not in an active timetable yet.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Qualifications")}>
              {qualifications.length ? (
                <Card>
                  {qualifications.map((qualification, index) => (
                    <div
                      key={qualification.pivot?.id ?? qualification.id}
                      className={`d-flex flex-column p-2 ${index === qualifications.length - 1 ? "" : "border-bottom"}`}
                    >
                      <span className="fw-semibold">
                        {[qualification.abbreviation ?? qualification.name, qualification.pivot?.field_of_study].filter(Boolean).join(" · ")}
                      </span>
                      {(qualification.pivot?.institution || qualification.pivot?.year) && (
                        <span className="font-size-xs text-iron-500">
                          {[qualification.pivot?.institution, qualification.pivot?.year].filter(Boolean).join(" · ")}
                        </span>
                      )}
                    </div>
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No qualification added.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Levels they may teach")}>
              {levels.length ? (
                <div className="d-flex flex-row flex-wrap gap-1">
                  {levels.map((level) => <Chip key={level.id}>{levelLabel(level)}</Chip>)}
                </div>
              ) : (
                <EmptyLine><T>No level set.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Availability and exams")}>
              <Card padded>
                <Row label={tr("Availability given")}>
                  {availability.semester_count
                    ? tr("{{given}} of {{total}} semesters", { given: availability.given_count ?? 0, total: availability.semester_count })
                    : <span className="text-iron-500">{tr("Not asked yet")}</span>}
                </Row>
                <Row label={tr("Invigilation sessions")}>{invigilation.session_count ?? 0}</Row>
                <Row label={tr("Next invigilation")}>
                  {invigilation.next_session_date ? formatDate(invigilation.next_session_date, "EEE dd MMM yyyy") : tr("None coming up")}
                </Row>
              </Card>
            </Section>

            <TeacherBranches teacherId={teacher.id} />

            <Section title={tr("Record")}>
              <Card padded>
                <Row label={tr("Joined")}>{formatDate(teacher.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(teacher.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}

export default TeacherDetails;
