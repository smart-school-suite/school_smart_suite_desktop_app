import { useSelector } from "react-redux";
import { GraduationCap, TriangleAlert } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import { BADGE_CONTEXT, Badge } from "../../components/Renderer/badges";
import { DAY, DetailsSkeleton, Fact, Section, show } from "../../components/Details/DetailParts";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { useGetSpecialtyDetails } from "../../hooks/specialty/useGetSpecialtyDetail";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { levelLabel } from "../Course/CourseParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/** Rich text with no words in it ("<p></p>") counts as no description. */
const hasText = (html) => Boolean(String(html ?? "").replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim());

/*
 * A specialty at a glance: its class (department and level), what it costs a student, how big it is, and
 * whether it has the halls its semester timetables need. The table row fills gaps while details load.
 */
function SpecialtyDetails({ handleClose, drawerData }) {
  const row = drawerData ?? {};
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency || "");
  const { data, isLoading, error } = useGetSpecialtyDetails(row.id);
  const specialty = data?.data ?? {};
  const level = specialty.level;

  const money = (value) => (value === null || value === undefined || value === "" ? "—" : formatMoney(Number(value) || 0, currency));
  const registration = specialty.registration_fee ?? row.registration_fee;
  const tuition = specialty.school_fee ?? row.tuition_fee;
  const total = registration === undefined && tuition === undefined ? null : (Number(registration) || 0) + (Number(tuition) || 0);
  const halls = specialty.total_halls ?? specialty.halls_count;
  const levelText = levelLabel({ name: level?.name ?? row.level_name, level: level?.level ?? row.level_number });
  // A graduation class: students who pass graduate at the end of the year instead of moving up a level.
  const graduationClass = Boolean(specialty.graduation_level ?? row.graduation_level);
  const status = specialty.status ?? row.status;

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
                  <GraduationCap size={18} strokeWidth={1.75} />
                </span>
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {show(specialty.department?.department_name ?? row.department)}
                  </span>
                  <span className="fs-6 fw-semibold text-break lh-sm">
                    {show(specialty.specialty_name ?? row.specialty_name)}
                  </span>
                  <span className="font-size-xs text-iron-500 text-truncate">{show(levelText)}</span>
                </div>
                {(status || graduationClass) && (
                  <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0">
                    {status && <Badge status={status} />}
                    {graduationClass && <Badge status={true} context={BADGE_CONTEXT.GRADUATION_CLASS} />}
                  </div>
                )}
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Students")} value={specialty.total_students ?? specialty.students_count} />
                <Fact label={tr("Courses")} value={specialty.total_courses ?? specialty.courses_count} />
                <Fact label={tr("Teachers")} value={specialty.total_teachers ?? specialty.teachers_count} />
                <Fact label={tr("Halls")} value={halls} last />
              </div>
            </section>

            {halls === 0 && (
              <div className="d-flex flex-row align-items-start gap-2 rounded-3 p-2 bg-old-lace-50 text-old-lace-700">
                <TriangleAlert size={14} className="flex-shrink-0 mt-1" />
                <span>
                  <T>No hall is assigned to this specialty. Semester timetables can only place its classes in its assigned halls.</T>
                </span>
              </div>
            )}

            <Section title={tr("Fees")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Registration fee")}>{money(registration)}</Row>
                <Row label={tr("Tuition fee")}>{money(tuition)}</Row>
                <div className="border-top" />
                <Row label={tr("Total per student")} strong>
                  {total === null ? "—" : money(total)}
                </Row>
              </div>
            </Section>

            <Section title={tr("Class")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Department")}>{show(specialty.department?.department_name ?? row.department)}</Row>
                <Row label={tr("Level")}>{show(level?.name ?? row.level_name)}</Row>
                <Row label={tr("Level number")}>{show(level?.level ?? row.level_number)}</Row>
                <Row label={tr("Graduation class")}>
                  <Badge status={graduationClass} context={BADGE_CONTEXT.GRADUATION_CLASS} />
                </Row>
                <Row label={tr("End of year")}>
                  {graduationClass ? tr("Students who pass graduate") : tr("Students who pass move up a level")}
                </Row>
              </div>
            </Section>

            {hasText(specialty.description ?? row.description) && (
              <Section title={tr("Description")}>
                <div className="border rounded-3 p-2 text-break">
                  <RichTextContent content={specialty.description ?? row.description} />
                </div>
              </Section>
            )}

            <Section title={tr("Record")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Created")}>{formatDate(specialty.created_at ?? row.created_at, DAY)}</Row>
                <Row label={tr("Last updated")}>{formatDate(specialty.updated_at ?? row.updated_at, DAY)}</Row>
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
export default SpecialtyDetails;
