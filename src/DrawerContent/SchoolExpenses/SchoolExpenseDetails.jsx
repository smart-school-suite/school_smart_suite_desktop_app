import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { SECTION_HEADING_CLASS, formatMoney } from "../../utils/finance/additionalFeePayment";
import { isRichTextEmpty } from "../../utils/richText/richText";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";

/*
 * Read-only view of a school expense. It reads the table row (category,
 * amount, date, description and dates), which the list refreshes after every
 * change, so it opens instantly with nothing to load.
 *
 * Same spacing as the other finance drawers: gap-3 between sections, gap-2
 * between items, p-2 inside cards.
 */
function SchoolExpenseDetails({ handleClose, drawerData }) {
  const expense = drawerData ?? {};
  const currency = useSelector(
    (state) => state.auth.user?.schoolDetails?.school?.country?.currency || "",
  );
  const amount = formatMoney(Number(expense.amount) || 0, currency);
  const inactiveCategory = expense.category_status === "inactive";

  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column align-items-center gap-1 border rounded-3 p-2 text-center">
            <span className="font-size-xs text-iron-500"><T>Amount spent</T></span>
            <span className="fs-4 fw-semibold">{amount}</span>
            <span className="font-size-xs text-iron-500">
              {formatDate(expense.date, "EEEE, dd MMM yyyy")}
            </span>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Category</T></span>
            <div className="border rounded-3 d-flex flex-column gap-1 p-2">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="font-size-sm fw-semibold text-truncate">
                  {expense.category_name || tr("Uncategorised")}
                </span>
                {expense.category_status && <Badge status={expense.category_status} />}
              </div>
              {inactiveCategory && (
                <span className="font-size-xs text-iron-500">
                  This category is inactive. The expense keeps it, but new expenses can&apos;t be
                  filed under it.
                </span>
              )}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Description</T></span>
            <div className="border rounded-3 p-2 font-size-sm">
              {isRichTextEmpty(expense.description) ? (
                <span className="text-iron-500"><T>No description.</T></span>
              ) : (
                <RichTextContent content={expense.description} />
              )}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Record</T></span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label={tr("Date incurred")}>{formatDate(expense.date, "dd MMM yyyy")}</Row>
              <Row label={tr("Recorded")}>{formatDate(expense.created_at)}</Row>
              {expense.updated_at && expense.updated_at !== expense.created_at && (
                <Row label={tr("Last updated")}>{formatDate(expense.updated_at)}</Row>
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
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default SchoolExpenseDetails;
