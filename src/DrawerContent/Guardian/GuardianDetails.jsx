import { Mail, MapPin, MessageSquareText, Phone } from "lucide-react";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetParentDetails } from "../../hooks/parent/useGetParentDetails";
import { DAY } from "../../ModalContent/ActivationCode/ActivationParts";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer, translateName } from "../../i18n/serverText";

const show = (value) => (value === null || value === undefined || value === "" ? "—" : value);
const capitalize = (value) =>
  value ? String(value).charAt(0).toUpperCase() + String(value).slice(1) : value;

const studentName = (student) =>
  student?.name || [student?.first_name, student?.last_name].filter(Boolean).join(" ");

/** One figure in the strip under the guardian's name. */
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

function Section({ title, aside, children }) {
  return (
    <section className="d-flex flex-column gap-2">
      <div className="d-flex flex-row align-items-center justify-content-between">
        <span className={SECTION_HEADING_CLASS}>{title}</span>
        {aside}
      </div>
      {children}
    </section>
  );
}

/** A contact line: icon, value, and what it is. */
function ContactLine({ icon: LineIcon, label, value }) {
  return (
    <div className="d-flex flex-row align-items-start gap-2">
      <LineIcon size={14} className="text-iron-400 flex-shrink-0 mt-1" />
      <div className="d-flex flex-column overflow-hidden">
        <span className={`text-break ${value ? "text-iron-900" : "text-iron-500"}`}>
          {value || tr("Not provided")}
        </span>
        <span className="font-size-xs text-iron-500">{label}</span>
      </div>
    </div>
  );
}

/** A student in the guardian's care: who, how related, where they study. */
function StudentItem({ student, last }) {
  const name = studentName(student);
  const specialty = student.specialty;
  const programme = [specialty?.specialty_name, specialty?.level?.name].filter(Boolean).join(" · ");
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <ProfileAvatar
        src={[assetUrl(student.current_avatar?.object_key), student.current_avatar?.url]}
        initials={getInitials(student.first_name, student.last_name, name)}
        size="2.25rem"
        alt={name || ""}
      />
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">{show(name)}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[translateServer(student.relationship?.name), student.matricule].filter(Boolean).join(" · ") || tr("Student")}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">{programme || "—"}</span>
      </div>
      <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0">
        {Boolean(student.dropout_status) ? (
          <Badge status="dropout" label={tr("Drop-out")} variant={BADGE_VARIANT.DANGER} />
        ) : (
          student.status && <Badge status={student.status} />
        )}
      </div>
    </div>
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
      {[4, 3, 2].map((rows, section) => (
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
 * A guardian's profile: how to reach them and the students in their care.
 */
function GuardianDetails({ handleClose, drawerData }) {
  const { id: parentId } = drawerData ?? {};
  const { data, isLoading, error } = useGetParentDetails(parentId);
  const g = (Array.isArray(data?.data) ? data.data[0] : data?.data) ?? {};
  const students = g.student ?? [];
  const current = students.filter((student) => !student.dropout_status);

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
                <ProfileAvatar initials={getInitials(null, null, g.name)} size="3.25rem" alt={g.name || ""} />
                <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
                  <span className="fs-6 fw-semibold text-truncate">{show(g.name)}</span>
                  <span className="font-size-xs text-iron-500 text-truncate">
                    Guardian · added {formatDate(g.created_at, DAY)}
                  </span>
                </div>
              </div>
              <div className="d-flex flex-row border-top">
                <Fact
                  label={tr("Students")}
                  value={students.length === current.length ? students.length : `${current.length} of ${students.length} current`}
                />
                <Fact label={tr("Language")} value={capitalize(translateName(g.preferred_language))} />
                <Fact label={tr("Prefers")} value={capitalize(translateName(g.preferred_contact_method))} last />
              </div>
            </section>

            <Section title={tr("Contact")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <ContactLine icon={Phone} label={tr("Phone")} value={g.phone} />
                <ContactLine icon={Mail} label={tr("Email")} value={g.email} />
                <ContactLine icon={MapPin} label={tr("Address")} value={g.address} />
                <ContactLine
                  icon={MessageSquareText}
                  label={tr("Preferred contact method")}
                  value={capitalize(translateName(g.preferred_contact_method))}
                />
              </div>
            </Section>

            <Section
              title={tr("Students")}
              aside={students.length > 0 && (
                <span className="font-size-xs text-iron-500">{students.length}</span>
              )}
            >
              {students.length ? (
                <div className="border rounded-3 d-flex flex-column">
                  {students.map((student, index) => (
                    <StudentItem key={student.id} student={student} last={index === students.length - 1} />
                  ))}
                </div>
              ) : (
                <span className="border rounded-3 p-2 text-iron-500">
                  <T>No students are linked to this guardian yet.</T>
                </span>
              )}
            </Section>

            <Section title={tr("Record")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Added")}>{formatDate(g.created_at, DAY)}</Row>
                <Row label={tr("Last updated")}>{formatDate(g.updated_at, DAY)}</Row>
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
export default GuardianDetails;
