import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Card, EmptyLine, Section } from "../../components/Details/DrawerParts";
import { assetUrl } from "../../utils/assets";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";

/**
 * The parts the course and joint course details drawers share: the course
 * types, who can teach it, how much of the week it takes, and its exams.
 */

const DAYS = {
  get monday() { return tr("Mon"); },
  get tuesday() { return tr("Tue"); },
  get wednesday() { return tr("Wed"); },
  get thursday() { return tr("Thu"); },
  get friday() { return tr("Fri"); },
  get saturday() { return tr("Sat"); },
  get sunday() { return tr("Sun"); },
};

/** "Mon, Wed, Fri" from the API's lower-case day names. */
export const daysLabel = (days = []) => days.map((day) => DAYS[day] ?? day).join(", ");

/** "Level 200"; the level number is added only when the name doesn't say it ("Year One · 100"). */
export const levelLabel = (level) => {
  const name = level?.name ?? "";
  const number = level?.level ? String(level.level) : "";
  return (number && !name.includes(number) ? [name, number] : [name || number]).filter(Boolean).join(" · ");
};

/** "4 h 30", "2 h", "45 min". */
export const hoursLabel = (minutes) => {
  const total = Number(minutes) || 0;
  if (!total) return "—";
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) return tr("{{count}} min", { count: rest });
  return rest ? tr("{{hours}} h {{minutes}}", { hours, minutes: String(rest).padStart(2, "0") }) : tr("{{hours}} h", { hours });
};

/** The course's types (core, elective...) in their own colours. */
export function CourseTypes({ types = [] }) {
  if (!types.length) return null;
  return (
    <div className="d-flex flex-row flex-wrap gap-1">
      {types.map((type) => (
        <span
          key={type.id}
          className="rounded-pill px-2 font-size-xs"
          style={{ background: type.background_color, color: type.text_color }}
        >
          {type.name}
        </span>
      ))}
    </div>
  );
}

/** The teachers who chose this course as one they can teach. */
export function TeachersSection({ teachers = [] }) {
  return (
    <Section
      title={tr("Can be taught by")}
      aside={teachers.length > 0 && <span className="font-size-xs text-iron-500">{teachers.length}</span>}
    >
      {teachers.length ? (
        <Card>
          {teachers.map((teacher, index) => (
            <div
              key={teacher.id}
              className={`d-flex flex-row align-items-center gap-2 p-2 ${index === teachers.length - 1 ? "" : "border-bottom"}`}
            >
              <ProfileAvatar
                src={[assetUrl(teacher.profile_picture)].filter(Boolean)}
                initials={getInitials(teacher.first_name, teacher.last_name, teacher.name)}
                size="1.75rem"
              />
              <span className="text-truncate">{teacher.name}</span>
            </div>
          ))}
        </Card>
      ) : (
        <EmptyLine><T>No teacher has chosen this course yet. Teachers pick the courses they can teach from their profile.</T></EmptyLine>
      )}
    </Section>
  );
}

/** How much of the week the course takes in the active timetables. */
export function ScheduleSection({ schedule }) {
  const sessions = schedule?.weekly_sessions ?? 0;
  return (
    <Section title={tr("Each week")}>
      {sessions ? (
        <Card padded>
          <Row label={tr("Sessions")}>
            {sessions}
            {schedule.joint_sessions > 0 && (
              <span className="text-iron-500"> · {tr("{{count}} joint", { count: schedule.joint_sessions })}</span>
            )}
          </Row>
          <Row label={tr("Teaching time")}>{hoursLabel(schedule.weekly_minutes)}</Row>
          <Row label={tr("Days")}>{daysLabel(schedule.days) || "—"}</Row>
          <Row label={tr("Teachers in the timetable")}>{schedule.scheduled_teacher_count ?? 0}</Row>
        </Card>
      ) : (
        <EmptyLine><T>Not in an active timetable yet.</T></EmptyLine>
      )}
    </Section>
  );
}

/** Its exam papers in the active exam timetables, grades and resits. */
export function ExamsSection({ exams, resitCount = 0 }) {
  const papers = exams?.paper_count ?? 0;
  const graded = exams?.graded_count ?? 0;
  if (!papers && !graded && !resitCount) {
    return (
      <Section title={tr("Exams")}>
        <EmptyLine><T>No exam paper or grade for this course yet.</T></EmptyLine>
      </Section>
    );
  }
  return (
    <Section title={tr("Exams")}>
      <Card padded>
        <Row label={tr("Exam papers")}>{papers}</Row>
        <Row label={tr("Next paper")}>{exams?.next_paper_date ? formatDate(exams.next_paper_date, "EEE dd MMM yyyy") : tr("None coming up")}</Row>
        <Row label={tr("Students graded")}>{graded}</Row>
        <Row label={tr("Students resitting")}>{resitCount}</Row>
      </Card>
    </Section>
  );
}
