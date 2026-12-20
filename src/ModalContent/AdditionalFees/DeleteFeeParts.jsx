import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import { assetUrl } from "../../utils/assets";
import { tr } from "../../i18n/T";

/** Shared pieces of the single and bulk Delete Additional Fee modals. */

export const paidOn = (fee) => Number(fee?.amount_paid) || 0;

/** One fee: who it is for, what it is and how much, plus an optional note. */
export function FeeRow({ fee, money, note, bordered = false }) {
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${bordered ? "border-bottom" : ""}`}>
      <div className="d-flex flex-row align-items-center gap-2">
        <ProfileAvatar
          src={[assetUrl(fee.profile_picture), fee.profile_picture_url]}
          initials={getInitials(fee.first_name, fee.last_name, fee.student_name)}
          size="2rem"
          alt={fee.student_name || ""}
        />
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="font-size-sm fw-semibold text-truncate">{fee.student_name || "—"}</span>
          <span className="font-size-xs text-iron-500 text-truncate">
            {fee.category || "—"} · {money(Number(fee.amount) || 0)}
          </span>
        </div>
        {fee.status && <Badge status={fee.status} />}
      </div>
      {note && <span className="font-size-xs text-old-lace-600 text-end">{note}</span>}
    </div>
  );
}

/** What deleting does, in plain words. */
export function DeleteConsequences({ count }) {
  const single = count === 1;
  return (
    <ul className="d-flex flex-column gap-1 font-size-sm m-0 ps-3">
      <li>
        {single ? tr("The fee is") : tr("The fees are")} removed from the student&apos;s charges and no
        longer {single ? "counts" : "count"} towards what they owe, including the promotion debt
        limit.
      </li>
      <li>
        This can&apos;t be undone. To charge {single ? "the student" : "students"} again, bill
        them again.
      </li>
      <li>If an amount or due date is wrong, update the {single ? "fee" : "fees"} instead.</li>
    </ul>
  );
}

/** A soft warning box, used for fees that cannot be deleted. */
export function Notice({ children }) {
  return (
    <div className="bg-old-lace-50 text-old-lace-600 rounded-3 p-2 font-size-sm">{children}</div>
  );
}
