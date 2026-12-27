import { Tags } from "lucide-react";
import { useSelector } from "react-redux";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  HeaderCard,
  Section,
  SplitBar,
  hasText,
} from "../../components/Details/DrawerParts";
import { useGetAdditionalFeeCategoryDetails } from "../../hooks/additionalFee/useGetAdditionalFeeCategoryDetails";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const DAY = "dd MMM yyyy";

/** The payment states of a fee, in order, each with its colour on the bar. */
const STATES = [
  { key: "paid", get label() { return tr("Paid"); }, color: "bg-fern-500" },
  { key: "partially_paid", get label() { return tr("Partially paid"); }, color: "bg-primary-500" },
  { key: "unpaid", get label() { return tr("Unpaid"); }, color: "bg-old-lace-400" },
  { key: "due", get label() { return tr("Due"); }, color: "bg-red-400" },
];

function LatestFee({ fee, money, last }) {
  const owed = Math.max(0, (Number(fee.amount) || 0) - (Number(fee.amount_paid) || 0));
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-semibold text-truncate">{fee.student_name || tr("Unknown student")}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[fee.matricule, fee.reason, fee.due_date && tr("Due {{date}}", { date: formatDate(fee.due_date, DAY) })]
            .filter(Boolean)
            .join(" · ")}
        </span>
      </div>
      <div className="d-flex flex-column align-items-end flex-shrink-0">
        <span className="fw-semibold">{money(fee.amount)}</span>
        {owed > 0 && fee.status !== "paid" && (
          <span className="font-size-xs text-iron-500">{tr("{{amount}} owed", { amount: money(owed) })}</span>
        )}
      </div>
      {fee.status && <Badge status={fee.status} />}
    </div>
  );
}

/**
 * An additional fee category: what it is for, and what was billed under it,
 * paid and still owed, with the latest fees.
 */
function AdditionalFeeCategoryDetails({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetAdditionalFeeCategoryDetails(drawerData?.id);
  const user = useSelector((state) => state.auth.user);
  const currency = user?.schoolDetails?.school?.country?.currency || "";
  const money = (value) => formatMoney(Number(value) || 0, currency);
  const category = data?.data ?? {};
  const overview = category.overview ?? {};
  const fees = overview.fees_count ?? 0;
  const latest = overview.latest ?? [];
  const parts = STATES.map((state) => ({ ...state, count: overview.by_status?.[state.key] ?? 0 }));

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 2, 3, 4]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={Tags}
              title={category.title}
              subtitle={
                fees
                  ? tr("Billed to {{count}} students · last on {{date}}", {
                      count: overview.students_count ?? 0,
                      date: formatDate(overview.last_billed_at, DAY),
                    })
                  : tr("Not billed to anyone yet")
              }
              badge={category.status && <Badge status={category.status} />}
              facts={[
                { label: tr("Billed"), value: money(overview.amount_billed) },
                { label: tr("Collected"), value: money(overview.amount_paid) },
                { label: tr("Outstanding"), value: money(overview.amount_outstanding) },
              ]}
            />

            <Section title={tr("Description")}>
              <Card padded>
                {hasText(category.description) ? (
                  <RichTextContent content={category.description} />
                ) : (
                  <span className="text-iron-500"><T>No description.</T></span>
                )}
              </Card>
            </Section>

            {fees > 0 && (
              <Section title={tr("Payments")}>
                <Card>
                  <SplitBar
                    title={tr("{{count}} fees", { count: fees })}
                    parts={parts}
                    total={fees}
                    emptyText={tr("None yet")}
                    last
                  />
                </Card>
                {overview.overdue_count > 0 && (
                  <span className="font-size-xs text-old-lace-700">
                    {overview.overdue_count === 1
                      ? tr("1 fee is past its due date and not fully paid.")
                      : tr("{{count}} fees are past their due date and not fully paid.", { count: overview.overdue_count })}
                  </span>
                )}
              </Section>
            )}

            <Section
              title={tr("Latest fees")}
              aside={fees > latest.length && <span className="font-size-xs text-iron-500">{tr("{{shown}} of {{total}}", { shown: latest.length, total: fees })}</span>}
            >
              {latest.length ? (
                <Card>
                  {latest.map((fee, index) => (
                    <LatestFee key={fee.id} fee={fee} money={money} last={index === latest.length - 1} />
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No student has been billed under this category yet.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Record")}>
              <Card padded>
                <Row label={tr("Created")}>{formatDate(category.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(category.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}

export default AdditionalFeeCategoryDetails;
