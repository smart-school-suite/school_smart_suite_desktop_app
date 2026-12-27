import { differenceInCalendarDays, parseISO } from "date-fns";
import { CalendarCheck2, CalendarRange, Lock, LockOpen } from "lucide-react";
import { Badge } from "@/components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  Fact,
  HeaderCard,
  Section,
} from "../../components/Details/DrawerParts";
import { useGetSchoolAcademicYearDetails } from "../../hooks/academicYear/useGetSchoolAcademicYearDetails";
import { formatNumber } from "../../utils/functions";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const DAY = "d MMM yyyy";
const day = (value) => (value ? formatDate(value, DAY) : "—");
const when = (value) => (value ? formatDate(value) : "—");
const toDate = (value) => (value ? parseISO(String(value).slice(0, 10)) : null);

function statusFor(start, end, today) {
  if (!start || !end) return null;
  if (today < start) return "upcoming";
  if (today <= end) return "ongoing";
  return "expired";
}

function timeline(year) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const start = toDate(year.start_date);
  const end = toDate(year.end_date);
  if (!start || !end) return null;
  const duration = year.duration_days ?? differenceInCalendarDays(end, start) + 1;
  const elapsed = year.elapsed_days ?? Math.max(0, Math.min(duration, differenceInCalendarDays(today, start) + 1));
  const status = year.status ?? statusFor(start, end, today);
  return {
    status,
    duration,
    elapsed,
    percent: duration ? Math.round((elapsed / duration) * 100) : 0,
    startsIn: differenceInCalendarDays(start, today),
    left: Math.max(0, duration - elapsed),
  };
}

function ProgressCard({ year, line }) {
  const caption =
    line.status === "upcoming"
      ? tr("Starts in {{count}} days", { count: line.startsIn })
      : line.status === "ongoing"
        ? tr("Day {{elapsed}} of {{duration}} · {{left}} days left", {
            elapsed: formatNumber(line.elapsed),
            duration: formatNumber(line.duration),
            left: formatNumber(line.left),
          })
        : tr("Ended on {{date}}", { date: day(year.end_date) });
  return (
    <Card padded>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2">
        <span className="fw-medium">{caption}</span>
        <span className="font-size-xs text-iron-500 flex-shrink-0">{line.percent}%</span>
      </div>
      <div className="rounded-pill overflow-hidden bg-iron-100" style={{ height: 6 }}>
        <div
          className={`h-100 rounded-pill ${line.status === "expired" ? "bg-iron-400" : "primary-background"}`}
          style={{ width: `${line.percent}%` }}
        />
      </div>
      <div className="d-flex flex-row align-items-center justify-content-between font-size-xs text-iron-500">
        <span>{day(year.start_date)}</span>
        <span>{day(year.end_date)}</span>
      </div>
    </Card>
  );
}

function SemesterRow({ semester, last }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-medium text-truncate">{semester.name || tr("Semester")}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {`${day(semester.start_date)} → ${day(semester.end_date)}`}
          {semester.timetable_published && (
            <span className="d-inline-flex align-items-center gap-1 ms-2">
              <CalendarCheck2 size={12} aria-hidden="true" />
              <T>Timetable published</T>
            </span>
          )}
        </span>
      </div>
      {semester.status && <Badge status={semester.status} />}
    </div>
  );
}

function CountsCard({ counts }) {
  const n = (key) => formatNumber(Number(counts?.[key] ?? 0));
  const rows = [
    [
      { label: tr("Students"), value: n("students") },
      { label: tr("Activated students"), value: n("activated_students") },
      { label: tr("Semesters"), value: n("semesters") },
    ],
    [
      { label: tr("Exams"), value: n("exams") },
      { label: tr("Resit exams"), value: n("resit_exams") },
      { label: tr("Fee schedules"), value: n("fee_schedules") },
    ],
  ];
  return (
    <Card>
      {rows.map((row, index) => (
        <div key={index} className={`d-flex flex-row ${index ? "border-top" : ""}`}>
          {row.map((fact, position) => (
            <Fact key={fact.label} label={fact.label} value={fact.value} last={position === row.length - 1} />
          ))}
        </div>
      ))}
    </Card>
  );
}

function LockLine({ locked, label, reasons, last }) {
  const LineIcon = locked ? Lock : LockOpen;
  return (
    <div className={`d-flex flex-row align-items-start gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <LineIcon size={14} className={`flex-shrink-0 mt-1 ${locked ? "text-iron-500" : "text-fern-600"}`} aria-hidden="true" />
      <div className="d-flex flex-column overflow-hidden">
        <span className="fw-medium">{label}</span>
        <span className="font-size-xs text-iron-500">
          {locked ? reasons.map((reason) => translateServer(reason)).join(" ") : tr("Can still be changed.")}
        </span>
      </div>
    </div>
  );
}

function AcademicYearDetails({ handleClose, drawerData }) {
  const { id: academicYearId } = drawerData ?? {};
  const { data, isLoading, error } = useGetSchoolAcademicYearDetails(academicYearId);
  const year = data?.data ?? {};
  const specialty = year.specialty ?? {};
  const line = timeline(year);
  const semesters = Array.isArray(year.semesters) ? year.semesters : null;
  const locks = year.locks;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 3, 4, 2]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={CalendarRange}
              title={year.system_academic_year?.name}
              subtitle={[specialty.specialty_name, specialty.level?.name, specialty.department?.department_name]
                .filter(Boolean)
                .join(" · ")}
              badge={line?.status && <Badge status={line.status} />}
              facts={[
                { label: tr("Starts"), value: day(year.start_date) },
                { label: tr("Ends"), value: day(year.end_date) },
                { label: tr("Length"), value: line ? tr("{{count}} days", { count: formatNumber(line.duration) }) : "—" },
              ]}
            />

            {line && (
              <Section title={tr("Progress")}>
                <ProgressCard year={year} line={line} />
              </Section>
            )}

            {semesters && (
              <Section
                title={tr("Semesters")}
                aside={<span className="font-size-xs text-iron-500">{formatNumber(semesters.length)}</span>}
              >
                {semesters.length ? (
                  <Card>
                    {semesters.map((semester, index) => (
                      <SemesterRow key={semester.id} semester={semester} last={index === semesters.length - 1} />
                    ))}
                  </Card>
                ) : (
                  <EmptyLine><T>No semesters have been created for this year yet.</T></EmptyLine>
                )}
              </Section>
            )}

            {year.counts && (
              <Section title={tr("Linked records")}>
                <CountsCard counts={year.counts} />
              </Section>
            )}

            {locks && (
              <Section title={tr("Editing")}>
                <Card>
                  <LockLine
                    locked={Boolean(locks.start_date?.length)}
                    label={tr("Start date")}
                    reasons={locks.start_date ?? []}
                  />
                  <LockLine
                    locked={Boolean(locks.end_date?.length)}
                    label={tr("End date")}
                    reasons={locks.end_date ?? []}
                    last
                  />
                </Card>
              </Section>
            )}

            <Section title={tr("History")}>
              <Card padded>
                <Row label={tr("Created")}>{when(year.created_at)}</Row>
                <Row label={tr("Last updated")}>{when(year.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default AcademicYearDetails;
