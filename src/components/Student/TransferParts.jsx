import { Building2, CircleCheck, MapPin } from "lucide-react";
import ProfileAvatar, { getInitials } from "../Profile/ProfileAvatar";
import { Badge, BADGE_VARIANT } from "../Renderer/badges";
import { tr } from "../../i18n/T";

/** Pieces shared by the transfer request drawers and the Transfers page. */

// A transfer request's status, as a badge.
export const TRANSFER_STATUS = {
  pending: { variant: BADGE_VARIANT.WARNING, get label() { return tr("Pending"); } },
  approved: { variant: BADGE_VARIANT.SUCCESS, get label() { return tr("Approved"); } },
  rejected: { variant: BADGE_VARIANT.DANGER, get label() { return tr("Rejected"); } },
  cancelled: { variant: BADGE_VARIANT.NEUTRAL, get label() { return tr("Cancelled"); } },
};

export function TransferStatusBadge({ status }) {
  const config = TRANSFER_STATUS[status];
  return <Badge status={status} label={config?.label ?? status} variant={config?.variant} />;
}

/** "Greenfield College · North": the school, then the branch when its name differs. */
export const branchLabel = (branch) => {
  if (!branch) return "—";
  const school = branch.school_name;
  return school && school !== branch.name ? `${school} · ${branch.name}` : branch.name ?? school ?? "—";
};

/** The student a transfer is about: avatar, name and where they study now. */
export function TransferStudentCard({ student, meta, children }) {
  const name = student?.name || [student?.first_name, student?.last_name].filter(Boolean).join(" ");
  return (
    <section className="border rounded-3 d-flex flex-column">
      <div className="d-flex flex-row align-items-center gap-2 p-2">
        <ProfileAvatar
          src={student?.profile_picture_url ?? student?.profile_picture}
          initials={getInitials(student?.first_name, student?.last_name, name)}
          size="2.5rem"
          alt={name || ""}
        />
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="fw-semibold text-truncate">{name || "—"}</span>
          <span className="font-size-xs text-iron-500 text-truncate">
            {meta ?? [student?.matricule, student?.specialty ?? student?.specialty_name, student?.level_name].filter(Boolean).join(" · ")}
          </span>
        </div>
      </div>
      {children}
    </section>
  );
}

/** A school branch to transfer to; a branch of the admin's own school is tagged. */
export function DestinationCard({ destination, selected, disabled, note, onSelect }) {
  return (
    <button
      type="button"
      disabled={disabled}
      aria-pressed={selected}
      onClick={() => onSelect(destination.id)}
      className={`semester-choice d-flex flex-row align-items-center gap-2 rounded-3 border p-2 text-start w-100 ${
        selected ? "semester-choice--selected" : ""
      } ${disabled ? "opacity-50" : ""}`}
    >
      <span
        className={`d-grid place-items-center rounded-3 flex-shrink-0 ${selected ? "primary-background text-white" : "primary-background-50 color-primary"}`}
        style={{ height: "2.25rem", width: "2.25rem" }}
      >
        <Building2 size={16} strokeWidth={1.75} />
      </span>
      <span className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className={`fw-semibold text-truncate ${selected ? "text-primary-600" : ""}`}>{destination.school_name}</span>
        <span className="d-flex flex-row align-items-center gap-1 font-size-xs text-iron-500 overflow-hidden">
          <span className="text-truncate">{destination.name}</span>
          {destination.city && (
            <>
              <MapPin size={11} className="flex-shrink-0" />
              <span className="text-truncate">{destination.city}</span>
            </>
          )}
        </span>
        {note && <span className="font-size-xs text-iron-500">{note}</span>}
      </span>
      {destination.same_school && (
        <Badge status="same_school" label={tr("Your school")} variant={BADGE_VARIANT.PRIMARY} showIcon={false} />
      )}
      {selected && <CircleCheck size={16} className="text-primary-500 flex-shrink-0" />}
    </button>
  );
}

/** Table cell for a request's status: the column holds the label (for filters), the row the status. */
export function TransferStatusRenderer({ data }) {
  return data?.status ? <TransferStatusBadge status={data.status} /> : null;
}

/** Table cell for whether the request was received or sent. */
export function TransferDirectionRenderer({ data }) {
  if (!data?.direction) return null;
  const incoming = data.direction === "incoming";
  return (
    <Badge
      status={data.direction}
      label={incoming ? tr("Incoming") : tr("Outgoing")}
      variant={incoming ? BADGE_VARIANT.PRIMARY : BADGE_VARIANT.NEUTRAL}
      showIcon={false}
    />
  );
}
