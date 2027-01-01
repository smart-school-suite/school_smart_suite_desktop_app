import { differenceInYears, isValid, parseISO } from "date-fns";
import { Fragment } from "react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetStudentDetails } from "../../hooks/student/useGetStudentDetails";
import { useGetStudentEnrollments } from "../../hooks/student/useGetStudentEnrollments";
import EnrollmentHistory from "../../components/Student/EnrollmentHistory";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { assetUrl } from "../../utils/assets";
import { Fact, Section, show } from "../../components/Details/DetailParts";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer, translateName } from "../../i18n/serverText";

// Activation (sub_status) in the words the activation code pages use.
const ACTIVATION_LABEL = {
  get subscribed() { return tr("Activated"); },
  get renewed() { return tr("Activated"); },
  get expired() { return tr("Activation expired"); },
  get pending() { return tr("Not activated"); },
};

const PAYMENT_FORMAT_LABEL = {
  get "one time"() { return tr("One time"); },
  get installmental() { return tr("Installments"); },
};

const capitalize = (value) =>
  value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : value;

// The date of birth as a calendar day (parseISO reads "2008-05-14" as local
// midnight), with the age in whole years.
function birth(dob) {
  const date = dob ? parseISO(String(dob).slice(0, 10)) : null;
  if (!date || !isValid(date)) return null;
  const today = new Date();
  const age = differenceInYears(today, date);
  return {
    date: formatDate(String(dob).slice(0, 10), DAY),
    age: age === 1 ? tr("1 year old") : tr("{{count}} years old", { count: age }),
    birthdayToday: date.getDate() === today.getDate() && date.getMonth() === today.getMonth(),
  };
}



function DetailsSkeleton() {
  return (
    <div className="d-flex flex-column gap-3">
      <div className="border rounded-3 d-flex flex-column gap-2 p-2">
        <div className="d-flex flex-row align-items-center gap-2">
          <RectangleSkeleton width="3.25rem" height="3.25rem" />
          <div className="d-flex flex-column gap-2 flex-grow-1">
            <RectangleSkeleton width="40%" height="0.9rem" />
            <RectangleSkeleton width="25%" height="0.7rem" />
          </div>
        </div>
        <RectangleSkeleton width="100%" height="2.5rem" />
      </div>
      {[4, 4, 4].map((rows, section) => (
        <div key={section} className="d-flex flex-column gap-2">
          <RectangleSkeleton width="20%" height="0.7rem" />
          <div className="border rounded-3 d-flex flex-column gap-2 p-2">
            {[...Array(rows)].map((_, index) => (
              <RectangleSkeleton key={index} width="100%" height="0.9rem" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/*
 * A student's profile: who they are, where they study and who to contact.
 * The badges come from the record (account status, activation, drop-out).
 */
function StudentDetails({ handleClose, drawerData }) {
  const { id: studentId } = drawerData ?? {};
  const { data, isLoading, error } = useGetStudentDetails(studentId);
  const { data: enrollmentData, isLoading: enrollmentsLoading } = useGetStudentEnrollments(studentId);
  const s = data?.data ?? {};
  const name = s.name || [s.first_name, s.last_name].filter(Boolean).join(" ");
  const guardian = s.guardian;
  const specialty = s.specialty;
  const level = specialty?.level?.name;
  const born = birth(s.DOB);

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
            <section className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center gap-2 p-2">
                <ProfileAvatar
                  src={[assetUrl(s.current_avatar?.object_key), s.current_avatar?.url]}
                  initials={getInitials(s.first_name, s.last_name, name)}
                  size="3.25rem"
                  alt={name || ""}
                />
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="fs-6 fw-semibold text-truncate">{show(name)}</span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    {s.username ? `@${s.username}` : "—"}
                  </span>
                  <div className="d-flex flex-row flex-wrap align-items-center gap-1">
                    {s.status && <Badge status={s.status} />}
                    {s.sub_status && (
                      <Badge status={s.sub_status} label={ACTIVATION_LABEL[s.sub_status]} />
                    )}
                    {Boolean(s.dropout_status) && (
                      <Badge status="dropout" label={tr("Drop-out")} variant={BADGE_VARIANT.DANGER} />
                    )}
                  </div>
                </div>
              </div>
              <div className="d-flex flex-row border-top">
                <Fact label={tr("Matricule")} value={s.matricule} />
                <Fact label={tr("Level")} value={level} />
                <Fact label={tr("Batch")} value={s.student_batch?.name} />
                <Fact label={tr("Age")} value={born?.age} last />
              </div>
            </section>

            <Section title={tr("Academic")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Specialty")}>{show(specialty?.specialty_name)}</Row>
                <Row label={tr("Department")}>{show(specialty?.department?.department_name)}</Row>
                <Row label={tr("Fee payment")}>
                  {show(PAYMENT_FORMAT_LABEL[s.payment_format] ?? s.payment_format)}
                </Row>
                <Row label={tr("Admitted")}>{formatDate(s.created_at, DAY)}</Row>
                <Row label={tr("Heard about us")}>{show(translateName(s.student_source?.name))}</Row>
              </div>
            </Section>

            <Section title={tr("Enrolment history")}>
              {enrollmentsLoading ? (
                <RectangleSkeleton width="100%" height="4rem" />
              ) : (
                <EnrollmentHistory enrollments={enrollmentData?.data ?? []} />
              )}
            </Section>

            <Section title={tr("Personal")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Email")}>{show(s.email)}</Row>
                <Row label={tr("Phone")}>{show(s.phone)}</Row>
                <Row label={tr("Gender")}>{show(translateServer(s.gender?.name))}</Row>
                <Row label={tr("Date of birth")}>
                  {born ? (
                    <span className="d-flex flex-row flex-wrap align-items-center justify-content-end gap-1">
                      {born.date}
                      {born.birthdayToday && <Badge status="birthday" label={tr("Birthday today")} variant={BADGE_VARIANT.PRIMARY} />}
                    </span>
                  ) : (
                    <span className="text-iron-500"><T>Not recorded</T></span>
                  )}
                </Row>
              </div>
            </Section>

            <Section title={tr("Guardian")}>
              {guardian ? (
                <div className="border rounded-3 d-flex flex-column">
                  <div className="d-flex flex-row align-items-center gap-2 p-2 border-bottom">
                    <ProfileAvatar initials={getInitials(null, null, guardian.name)} size="2.25rem" />
                    <div className="d-flex flex-column overflow-hidden flex-grow-1">
                      <span className="font-size-sm fw-semibold text-truncate">
                        {show(guardian.name)}
                      </span>
                      <span className="font-size-xs text-iron-500 text-truncate">
                        {s.relationship?.name ? tr("{{relationship}} of {{name}}", { relationship: translateServer(s.relationship.name), name: s.first_name || name }) : tr("Guardian")}
                      </span>
                    </div>
                  </div>
                  <div className="d-flex flex-column gap-2 p-2">
                    {[
                      [tr("Phone"), guardian.phone],
                      [tr("Email"), guardian.email],
                      [tr("Address"), guardian.address],
                      [tr("Language"), capitalize(translateName(guardian.preferred_language))],
                    ].map(([label, value]) => (
                      <Fragment key={label}>
                        <Row label={label}>{show(value)}</Row>
                      </Fragment>
                    ))}
                  </div>
                </div>
              ) : (
                <span className="border rounded-3 p-2 text-iron-500">
                  <T>No guardian linked to this student.</T>
                </span>
              )}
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
export default StudentDetails;
