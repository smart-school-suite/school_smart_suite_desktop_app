import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { isRichTextEmpty } from "../../utils/richText/richText";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";

/** Read-only view of an expense category, from its table row. */
function ExpenseCategoryDetails({ drawerData, handleClose }) {
  const category = drawerData ?? {};
  const hasCount = category.expenses_count !== undefined && category.expenses_count !== null;
  const count = Number(category.expenses_count) || 0;
  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <div className="d-flex flex-column gap-3">
          <section className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
            <div className="d-flex flex-column overflow-hidden flex-grow-1">
              <span className="font-size-sm fw-semibold text-truncate">{category.name || "—"}</span>
              {hasCount && (
                <span className="font-size-xs text-iron-500">
                  {count} {count === 1 ? "expense" : "expenses"} filed under it
                </span>
              )}
            </div>
            {category.status && <Badge status={category.status} />}
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Description</T></span>
            <div className="border rounded-3 p-2 font-size-sm">
              {isRichTextEmpty(category.description) ? (
                <span className="text-iron-500"><T>No description.</T></span>
              ) : (
                <RichTextContent content={category.description} />
              )}
            </div>
          </section>

          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Record</T></span>
            <div className="border rounded-3 d-flex flex-column gap-2 p-2">
              <Row label={tr("Created")}>{formatDate(category.created_at)}</Row>
              {category.updated_at && category.updated_at !== category.created_at && (
                <Row label={tr("Updated")}>{formatDate(category.updated_at)}</Row>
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
export default ExpenseCategoryDetails;
