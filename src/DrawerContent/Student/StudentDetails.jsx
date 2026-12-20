import { differenceInYears, isValid, parseISO } from "date-fns";
import { Fragment } from "react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetStudentDetails } from "../../hooks/student/useGetStudentDetails";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

// Activation (sub_status) in the words the activation code pages use.
const ACTIVATION_LABEL = {
  subscribed: "Activated",
  renewed: "Activated",
  expired: "Activation expired",
  pending: "Not activated",
};

const PAYMENT_FORMAT_LABEL = {
  "one time": "One time",
  installmental: "Installments",
};

const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);
const capitalize = (value) =>
  value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : value;

function birthday(dob) {
  if (!dob) return "—";
  const date = parseISO(String(dob));
  if (!isValid(date)) return dob;
  return `${formatDate(dob, DAY)} · ${differenceInYears(new Date(), date)} yrs`;
}

/** One figure in the strip under the student's name. */
function Fact({ label, value, last = false }) {
  return (
    <div
      className={`d-flex flex-column gap-1 p-2 flex-grow-1 overflow-hidden ${last ? "" : "border-end"}`}
      style={{ flexBasis: 0 }}
    >
      <span className="font-size-xs text-iron-500">{label}</span>
      <span className="font-size-sm fw-semibold text-truncate">{show(value)}</span>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <section className="d-flex flex-column gap-2">
      <span className={SECTION_HEADING_CLASS}>{title}</span>
      {children}
    </section>
  );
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
  const s = data?.data ?? {};
  const name = s.name || [s.first_name, s.last_name].filter(Boolean).join(" ");
  const guardian = s.guardian;
  const specialty = s.specialty;
  const level = specialty?.level?.name;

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
                <Fact label={tr("Batch")} value={s.student_batch?.name} last />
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
                <Row label={tr("Heard about us")}>{show(s.student_source?.name)}</Row>
              </div>
            </Section>

            <Section title={tr("Personal")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Email")}>{show(s.email)}</Row>
                <Row label={tr("Phone")}>{show(s.phone)}</Row>
                <Row label={tr("Gender")}>{show(s.gender?.name)}</Row>
                <Row label={tr("Date of birth")}>{birthday(s.DOB)}</Row>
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
                        {s.relationship?.name ? `${s.relationship.name} of ${s.first_name || name}` : "Guardian"}
                      </span>
                    </div>
                  </div>
                  <div className="d-flex flex-column gap-2 p-2">
                    {[
                      ["Phone", guardian.phone],
                      ["Email", guardian.email],
                      ["Address", guardian.address],
                      ["Language", capitalize(guardian.preferred_language)],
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
