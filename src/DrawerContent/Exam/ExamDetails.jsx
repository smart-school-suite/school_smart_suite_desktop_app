import { FileText, Lock, TriangleAlert } from "lucide-react";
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
import { useGetExamDetails } from "../../hooks/exam/useGetExamDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { EXAM_TYPE_LABEL } from "@/constants";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const typeLabel = (type) => (type ? tr(EXAM_TYPE_LABEL[type] ?? type) : null);

/*
 * An exam at a glance: what it is, when it runs, which class sits it and
 * whether it can be graded. The table row fills gaps while details load.
 */
function ExamDetails({ drawerData, handleClose }) {
  const row = drawerData ?? {};
  const { data, isLoading, error } = useGetExamDetails(row.id);
  const exam = data?.data ?? {};
  const examType = exam.exam_type;
  const specialty = exam.school_year?.specialty;
  const level = specialty?.level;
  const academicYear = exam.school_year?.system_academic_year?.name ?? row.school_year;
  const name = examType?.exam_name ?? row.exam_name;
  const gradeScaleLinked = Boolean(exam.exam_grade_scale ?? exam.grades_category_id);
  const locked = Boolean(exam.has_evaluated_candidates);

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
                  <FileText size={18} strokeWidth={1.75} />
                </span>
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {show(examType?.semesters?.name ?? row.semester)}
                  </span>
                  <span className="fs-6 fw-semibold text-truncate">{show(name)}</span>
                </div>
                {exam.status && <Badge status={exam.status} />}
              </div>
              <div className="px-2 pb-2">
                <DateRange start={exam.start_date} end={exam.end_date} />
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Max score")} value={exam.max_score ?? row.max_score} />
                <Fact label={tr("Duration")} value={daysLabel(calendarDays(exam.start_date, exam.end_date))} />
                <Fact label={tr("Type")} value={typeLabel(examType?.type ?? row.exam_type)} last />
              </div>
            </section>

            <Section title={tr("Class")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Specialty")}>{show(specialty?.specialty_name ?? row.specialty_name)}</Row>
                <Row label={tr("Level")}>
                  {show(level?.name ?? row.level_name ?? level?.level ?? row.level_number)}
                </Row>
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
                <Row label={tr("Scores")}>{locked ? tr("Recorded") : tr("None yet")}</Row>
              </div>
              {!gradeScaleLinked && (
                <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-old-lace-50 text-old-lace-700">
                  <TriangleAlert size={14} className="flex-shrink-0 mt-1" />
                  <span>
                    <T>Link a grade scale before entering scores: it turns each candidate's score into a grade.</T>
                  </span>
                </div>
              )}
              {locked && (
                <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-iron-50 text-iron-600">
                  <Lock size={14} className="flex-shrink-0 mt-1" />
                  <span>
                    <T>Candidates have been evaluated, so the max score and grade scale can no longer change.</T>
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
export default ExamDetails;
