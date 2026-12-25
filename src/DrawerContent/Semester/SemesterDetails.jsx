import { CalendarRange } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import {
  DAY,
  DateRange,
  DetailsSkeleton,
  Fact,
  Section,
  calendarDays,
  daysLabel,
  periodStatus,
  show,
} from "../../components/Details/DetailParts";
import { useGetSchoolSemesterDetails } from "../../hooks/schoolSemester/useGetSchoolSemesterDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

// The stored status (pending / active / expired) in the words used for exams.
const STATUS_LABEL = { get upcoming() { return tr("Upcoming"); }, get active() { return tr("Active"); }, get finished() { return tr("Ended"); } };

/** "15 weeks · 105 days" for long periods, "12 days" for short ones. */
function durationLabel(days) {
  if (!days) return daysLabel(days);
  if (days < 14) return daysLabel(days);
  return tr("{{weeks}} weeks", { weeks: Math.round(days / 7) });
}

/*
 * A semester at a glance: which class it belongs to, when it runs and
 * whether its timetable is out. The table row fills gaps the details
 * response leaves (the academic year).
 */
function SemesterDetails({ handleClose, drawerData }) {
  const row = drawerData ?? {};
  const { data, isLoading, error } = useGetSchoolSemesterDetails(row.id);
  const semester = data?.data ?? {};
  const specialty = semester.school_year?.specialty;
  const level = specialty?.level;
  const status = periodStatus(semester.start_date, semester.end_date);
  const days = calendarDays(semester.start_date, semester.end_date);
  const published = Boolean(semester.timetable_published ?? row.timetable_published);

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[3, 1, 2]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <section className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-start gap-2 p-2">
                <span
                  className="d-flex align-items-center justify-content-center rounded-3 bg-primary-50 text-primary-600 flex-shrink-0"
                  style={{ width: "2.5rem", height: "2.5rem" }}
                >
                  <CalendarRange size={18} strokeWidth={1.75} />
                </span>
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {show(specialty?.specialty_name ?? row.specialty_name)}
                  </span>
                  <span className="fs-6 fw-semibold text-truncate">
                    {show(semester.semester?.name ?? row.semester_name)}
                  </span>
                </div>
                {status && <Badge status={status} label={tr(STATUS_LABEL[status])} />}
              </div>
              <div className="px-2 pb-2">
                <DateRange start={semester.start_date} end={semester.end_date} />
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Duration")} value={durationLabel(days)} />
                <Fact label={tr("Level")} value={level?.name ?? row.level_name} />
                <Fact label={tr("Academic year")} value={row.school_year} last />
              </div>
            </section>

            <Section title={tr("Class")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Specialty")}>{show(specialty?.specialty_name ?? row.specialty_name)}</Row>
                <Row label={tr("Level")}>
                  {show(level?.name ?? row.level_name ?? level?.level ?? row.level_number)}
                </Row>
                <Row label={tr("Academic year")}>{show(row.school_year)}</Row>
              </div>
            </Section>

            <Section title={tr("Timetable")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Status")}>
                  {published ? (
                    <Badge status="published" label={tr("Published")} variant={BADGE_VARIANT.SUCCESS} />
                  ) : (
                    <Badge status="not_published" label={tr("Not published")} variant={BADGE_VARIANT.NEUTRAL} />
                  )}
                </Row>
              </div>
            </Section>

            <Section title={tr("Record")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Created")}>{formatDate(semester.created_at, DAY)}</Row>
                <Row label={tr("Last updated")}>{formatDate(semester.updated_at, DAY)}</Row>
              </div>
              <span className="font-size-xs text-iron-500">
                <T>Semesters are kept after they end, with their timetable, exams and results. If the dates are wrong, update the semester.</T>
              </span>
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
export default SemesterDetails;
