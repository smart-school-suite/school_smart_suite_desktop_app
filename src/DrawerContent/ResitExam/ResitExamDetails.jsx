import { RotateCcw, TriangleAlert } from "lucide-react";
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
  show,
} from "../../components/Details/DetailParts";
import { useGetResitExamDetails } from "../../hooks/resitExam/useGetResitExamDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

// The API's resit statuses, as the app's badge statuses.
const STATUS = { upcoming: "upcoming", active: "ongoing", finished: "ended", unscheduled: "not_scheduled" };

/*
 * A resit exam at a glance, in the exam details drawer's layout: what it is,
 * when it runs, who resits it, which class it belongs to and whether it can
 * be graded. The table row fills gaps while details load.
 */
function ResitExamDetails({ drawerData, handleClose }) {
  const row = drawerData ?? {};
  const { data, isLoading, error } = useGetResitExamDetails(row.id);
  const exam = data?.data ?? {};
  const examType = exam.exam_type;
  const specialty = exam.school_year?.specialty;
  const level = specialty?.level;
  const academicYear = exam.school_year?.system_academic_year?.name;
  const gradeScaleLinked = Boolean(exam.exam_grade_scale ?? exam.grades_category_id);
  const candidates = exam.resit_candidates?.length;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[3, 2, 2]} />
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
                  <RotateCcw size={18} strokeWidth={1.75} />
                </span>
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="font-size-xs text-iron-500 text-truncate">{show(examType?.semesters?.name)}</span>
                  <span className="fs-6 fw-semibold text-truncate">{show(examType?.exam_name ?? row.exam_name)}</span>
                </div>
                {exam.status && <Badge status={STATUS[exam.status] ?? exam.status} />}
              </div>
              <div className="px-2 pb-2">
                <DateRange start={exam.start_date} end={exam.end_date} />
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Max score")} value={exam.max_score ?? row.max_score} />
                <Fact label={tr("Duration")} value={daysLabel(calendarDays(exam.start_date, exam.end_date))} />
                <Fact label={tr("Candidates")} value={candidates} last />
              </div>
            </section>

            <Section title={tr("Class")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Specialty")}>{show(specialty?.specialty_name ?? row.specialty_name)}</Row>
                <Row label={tr("Level")}>{show(level?.name ?? row.level_name ?? level?.level)}</Row>
                <Row label={tr("Academic year")}>{show(academicYear)}</Row>
              </div>
            </Section>

            <Section title={tr("Grading")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Grade scale")}>
                  {gradeScaleLinked ? (
                    <Badge status="linked" label={tr("Linked")} variant={BADGE_VARIANT.SUCCESS} />
                  ) : (
                    <Badge status="not_linked" label={tr("Not linked")} variant={BADGE_VARIANT.WARNING} />
                  )}
                </Row>
                {exam.exam_grade_scale?.max_score != null && (
                  <Row label={tr("Scale out of")}>{exam.exam_grade_scale.max_score}</Row>
                )}
              </div>
              {!gradeScaleLinked && (
                <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-old-lace-50 text-old-lace-700">
                  <TriangleAlert size={14} className="flex-shrink-0 mt-1" />
                  <span>
                    <T>Link a grade scale before entering resit scores: it turns each candidate's score into a grade.</T>
                  </span>
                </div>
              )}
            </Section>

            <Section title={tr("Record")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Created")}>{formatDate(exam.created_at, DAY)}</Row>
                <Row label={tr("Last updated")}>{formatDate(exam.updated_at, DAY)}</Row>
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
export default ResitExamDetails;
