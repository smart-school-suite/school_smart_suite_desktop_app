import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetActivationCodeTransactionDetails } from "../../hooks/activationCode/useGetActivationCodeTransactionDetails";
import { SECTION_HEADING_CLASS, formatMoney } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";

/*
 * One activation code purchase: what was paid, how, and the codes it bought
 * (with which are used). The summary comes from the row; the code list is
 * fetched for the purchase.
 */
function ActivationCodeTransactionDetails({ drawerData, handleClose }) {
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const money = (value) => formatMoney(Number(value) || 0, currency);
  const row = drawerData ?? {};
  const { data, isLoading, failureCount } = useGetActivationCodeTransactionDetails(row.id);
  const t = { ...row, ...(data?.data ?? {}) };
  const codes = data?.data?.codes ?? [];
  const lines = [
    { label: tr("Teacher codes"), count: t.teacher_codes, amount: t.teacher_amount },
    { label: tr("Student codes"), count: t.student_codes, amount: t.student_amount },
  ].filter((line) => Number(line.count) > 0);

  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column align-items-center gap-1 border rounded-3 p-2 text-center">
            <span className="font-size-xs text-iron-500"><T>Amount paid</T></span>
            <span className="fs-4 fw-semibold">{money(t.amount)}</span>
            <span className="font-size-xs text-iron-500">
              {[t.payment_method, formatDate(t.created_at)].filter(Boolean).join(" · ")}
            </span>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Purchased</T></span>
            <div className="border rounded-3 d-flex flex-column">
              {lines.length > 0 && (
                <div className="d-flex flex-column gap-2 p-2 border-bottom">
                  {lines.map((line) => (
                    <Row key={line.label} label={`${line.label} × ${line.count}`}>
                      {money(line.amount)}
                    </Row>
                  ))}
                </div>
              )}
              <div className="d-flex flex-column gap-2 p-2">
                <Row label={tr("Codes")}>{t.codes_count ?? "—"}</Row>
                <Row label={tr("Used")}>
                  {t.codes_count !== undefined ? `${t.used_codes ?? 0} of ${t.codes_count}` : "—"}
                </Row>
                <Row label={tr("Total")} strong>
                  {money(t.amount)}
                </Row>
              </div>
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Payment</T></span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label={tr("Status")}>{t.status ? <Badge status={t.status} /> : "—"}</Row>
              <Row label={tr("Transaction")}>
                <span className="font-monospace">{t.transaction_id || "—"}</span>
              </Row>
              <Row label={tr("Payment ref")}>
                <span className="font-monospace">{t.payment_ref || "—"}</span>
              </Row>
              <Row label={tr("Method")}>{t.payment_method || "—"}</Row>
              <Row label={tr("Date")}>{formatDate(t.created_at)}</Row>
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Codes</T></span>
            {isLoading && failureCount === 0 ? (
              <RectangleSkeleton width="100%" height="6rem" />
            ) : codes.length === 0 ? (
              <span className="font-size-sm text-iron-500">
                <T>The codes of this purchase could not be listed.</T>
              </span>
            ) : (
              <div className="border rounded-3 d-flex flex-column">
                {codes.map((code, index) => (
                  <div
                    key={code.id}
                    className={`d-flex flex-row align-items-center gap-2 p-2 ${
                      index < codes.length - 1 ? "border-bottom" : ""
                    }`}
                  >
                    <div className="d-flex flex-column overflow-hidden flex-grow-1">
                      <span className="font-size-sm fw-semibold font-monospace text-truncate">
                        {code.code}
                      </span>
                      <span className="font-size-xs text-iron-500 text-capitalize">
                        {[code.code_type, money(code.price)].filter(Boolean).join(" · ")}
                      </span>
                    </div>
                    <Badge status={code.used_status} />
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-end p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ActivationCodeTransactionDetails;
