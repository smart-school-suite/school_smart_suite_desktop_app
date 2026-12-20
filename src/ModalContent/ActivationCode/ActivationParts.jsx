import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import T from "../../i18n/T";

/** Shared pieces of the student and teacher activation modals. */

export const DAY = "dd MMM yyyy";

/** Avatar, name and one muted line (username, specialty, ...). */
export function PersonCard({ person, details = [] }) {
  const p = person ?? {};
  const name = p.name || [p.first_name, p.last_name].filter(Boolean).join(" ");
  return (
    <div className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
      <ProfileAvatar
        src={[assetUrl(p.profile_picture), p.profile_picture_url]}
        initials={getInitials(p.first_name, p.last_name, name)}
        size="2.25rem"
        alt={name || ""}
      />
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">{name || "—"}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[p.username && `@${p.username}`, ...details].filter(Boolean).join(" · ") || "—"}
        </span>
      </div>
    </div>
  );
}

/** Past activations: [{ code, school_year?, activated_at, expires_at, status }]. */
export function ActivationHistory({ items }) {
  if (!items?.length) return null;
  return (
    <section className="d-flex flex-column gap-2">
      <span className={SECTION_HEADING_CLASS}><T>Activations</T></span>
      <div className="border rounded-3 d-flex flex-column">
        {items.map((item, index) => (
          <div
            key={`${item.code}-${item.activated_at}`}
            className={`d-flex flex-row align-items-center gap-2 p-2 ${
              index < items.length - 1 ? "border-bottom" : ""
            }`}
          >
            <div className="d-flex flex-column overflow-hidden flex-grow-1">
              <span className="font-size-sm fw-semibold text-truncate">
                {item.school_year || item.code || "—"}
              </span>
              <span className="font-size-xs text-iron-500 text-truncate">
                {[
                  item.school_year ? item.code : null,
                  `${formatDate(item.activated_at, DAY)} → ${formatDate(item.expires_at, DAY)}`,
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <Badge status={item.status} />
          </div>
        ))}
      </div>
    </section>
  );
}
