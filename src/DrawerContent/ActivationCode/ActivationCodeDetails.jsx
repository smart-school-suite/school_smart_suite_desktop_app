import { useSelector } from "react-redux";
import { toast } from "react-hot-toast";
import { Icon } from "@iconify/react";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import { Badge, BADGE_CONTEXT } from "../../components/Renderer/badges";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import ToastWarning from "../../components/Toast/ToastWarning";
import { SECTION_HEADING_CLASS, formatMoney } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { DAY, PersonCard } from "../../ModalContent/ActivationCode/ActivationParts";

/*
 * One activation code, read from the table row: its validity, who used it
 * (and until when), and the purchase it came from.
 */
function ActivationCodeDetails({ drawerData, handleClose }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(Number(value) || 0, currency);
  const c = drawerData ?? {};
  const usage = c.usage;
  const purchase = c.transaction;
  const isTeacher = c.code_type === "teacher";

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(c.code);
      toast.custom(<ToastSuccess title="Code Copied" description={`${c.code} is on your clipboard.`} />);
    } catch {
      toast.custom(<ToastWarning title="Copy Failed" description="Copy the code manually." />);
    }
  };

  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column align-items-center gap-1 border rounded-3 p-2 text-center">
            <span className="font-size-xs text-iron-500 text-capitalize">
              {c.code_type ? `${c.code_type} code` : "Activation code"}
            </span>
            <button
              type="button"
              className="remove-button-styles d-flex flex-row align-items-center gap-2 fs-4 fw-semibold font-monospace"
              onClick={copy}
              title="Copy to clipboard"
            >
              {c.code || "—"}
              <Icon icon="solar:copy-linear" width="18" height="18" className="text-iron-500" />
            </button>
            <div className="d-flex flex-row align-items-center gap-1">
              {c.used_status && <Badge status={c.used_status} />}
              {c.status === "expired" && !usage && (
                <Badge status={c.status} context={BADGE_CONTEXT.ACTIVATION_CODE} />
              )}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}>Code</span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label="Price">{money(c.price)}</Row>
              <Row label="Access given">
                {isTeacher ? "365 days from use" : "Until the school year ends"}
              </Row>
              <Row label="Use before">{formatDate(c.expires_at, DAY)}</Row>
              {!usage && c.expires_in && <Row label="Expires">{c.expires_in}</Row>}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}>Used by</span>
            {usage ? (
              <div className="d-flex flex-column gap-2">
                <PersonCard person={usage} details={[usage.account_type]} />
                <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                  <Row label="Status">{usage.status ? <Badge status={usage.status} /> : "—"}</Row>
                  {usage.school_year && <Row label="School year">{usage.school_year}</Row>}
                  <Row label="Activated">{formatDate(usage.activated_at)}</Row>
                  <Row label="Access until" strong>
                    {formatDate(usage.expires_at, DAY)}
                  </Row>
                </div>
              </div>
            ) : (
              <span className="border rounded-3 p-2 font-size-sm text-iron-500">
                Not used yet. Activate a {c.code_type || "user"} account with it before{" "}
                {formatDate(c.expires_at, DAY)}.
              </span>
            )}
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}>Purchase</span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              {purchase ? (
                <>
                  <Row label="Transaction">
                    <span className="font-monospace">{purchase.transaction_id || "—"}</span>
                  </Row>
                  <Row label="Payment ref">
                    <span className="font-monospace">{purchase.payment_ref || "—"}</span>
                  </Row>
                  <Row label="Method">{purchase.payment_method || "—"}</Row>
                  <Row label="Purchase total">{money(purchase.amount)}</Row>
                  <Row label="Bought">{formatDate(purchase.created_at)}</Row>
                </>
              ) : (
                <Row label="Bought">{formatDate(c.created_at)}</Row>
              )}
            </div>
          </section>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-end p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ActivationCodeDetails;
