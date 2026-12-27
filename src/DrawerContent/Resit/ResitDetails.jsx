import { BookOpenCheck, Repeat, Wallet } from "lucide-react";
import { useSelector } from "react-redux";
import { Badge } from "@/components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  HeaderCard,
  Section,
} from "../../components/Details/DrawerParts";
import { useGetResitDetails } from "../../hooks/studentResit/useGetResitDetails";
import { PersonCard } from "../../ModalContent/ActivationCode/ActivationParts";
import { formatNumber } from "../../utils/functions";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const when = (value) => (value ? formatDate(value) : "—");
const num = (value) => Number(value ?? 0);

const STATUS_LABELS = { passed: "Passed", failed: "Failed" };

function scoreText(score, grade, status) {
  if (score == null) return null;
  const label = status && (STATUS_LABELS[String(status).toLowerCase()] ? tr(STATUS_LABELS[String(status).toLowerCase()]) : translateServer(status));
  return [String(Math.round(num(score) * 100) / 100), grade, label].filter(Boolean).join(" · ");
}

function FeeCard({ resit, money }) {
  const fee = num(resit.resit_fee);
  const paid = num(resit.amount_paid);
  const percent = fee ? Math.min(100, Math.round((paid / fee) * 100)) : 0;
  const showTotal = resit.total_paid != null && num(resit.total_paid) !== paid;
  return (
    <Card padded>
      <div className="d-flex flex-row align-items-end justify-content-between gap-2">
        <div className="d-flex flex-column">
          <span className="font-size-xs text-iron-500"><T>Balance</T></span>
          <span className="fs-6 fw-semibold">{money(resit.balance)}</span>
        </div>
        <span className="font-size-xs text-iron-500">
          {tr("{{paid}} of {{fee}} paid", { paid: money(paid), fee: money(fee) })}
        </span>
      </div>
      <div className="rounded-pill overflow-hidden bg-iron-100" style={{ height: 6 }}>
        <div
          className={`h-100 rounded-pill ${percent >= 100 ? "bg-fern-500" : "primary-background"}`}
          style={{ width: `${percent}%` }}
        />
      </div>
      <Row label={tr("Resit Fee")}>{money(fee)}</Row>
      <Row label={tr("Paid for this attempt")}>{money(paid)}</Row>
      {showTotal && <Row label={tr("Paid Across All Attempts")}>{money(resit.total_paid)}</Row>}
      {num(resit.attempts) > 1 && (
        <span className="font-size-xs text-iron-500">
          <T>Each new attempt is paid again, so the balance covers the current attempt only.</T>
        </span>
      )}
    </Card>
  );
}

function PaymentRow({ payment, money, last }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <span
        className="d-grid flex-shrink-0 rounded-circle bg-iron-100 text-iron-600"
        style={{ width: "1.75rem", height: "1.75rem", placeItems: "center" }}
        aria-hidden="true"
      >
        <Wallet size={13} />
      </span>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-medium text-truncate">{money(payment.amount)}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[payment.payment_method && translateServer(payment.payment_method), payment.transaction_id]
            .filter(Boolean)
            .join(" · ") || "—"}
        </span>
      </div>
      <span className="font-size-xs text-iron-500 flex-shrink-0">{when(payment.paid_at)}</span>
    </div>
  );
}

function MarkRow({ mark, attempt, latest, last }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-medium text-truncate">
          {tr("Attempt {{count}}", { count: attempt })}
          {latest && <span className="font-size-xs fw-normal text-iron-500"> · {tr("latest")}</span>}
        </span>
        <span className="font-size-xs text-iron-500">{when(mark.marked_at)}</span>
      </div>
      <span className="fw-semibold flex-shrink-0">{scoreText(mark.score, mark.grade, mark.grade_status)}</span>
    </div>
  );
}

function ResitDetails({ drawerData, handleClose }) {
  const user = useSelector((state) => state.auth.user);
  const currency = user?.schoolDetails?.school?.country?.currency ?? "";
  const money = (value) => `${formatNumber(num(value))} ${currency}`.trim();
  const { data, isLoading, error } = useGetResitDetails(drawerData?.id);
  const resit = data?.data;
  const payments = Array.isArray(resit?.payments) ? resit.payments : null;
  const marks = Array.isArray(resit?.marks) ? resit.marks : null;
  const latestScore = scoreText(resit?.resit_score, resit?.resit_grade, resit?.resit_grade_status);
  const level = resit?.level_name || (resit?.level_number ? tr("Level {{count}}", { count: resit.level_number }) : null);

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[1, 3, 4, 2]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          resit && (
            <div className="d-flex flex-column gap-3">
              <HeaderCard
                icon={resit.is_carry_over ? Repeat : BookOpenCheck}
                title={resit.course_title}
                subtitle={[
                  resit.course_code,
                  resit.course_credit != null && tr("{{count}} credits", { count: formatNumber(num(resit.course_credit)) }),
                  resit.is_carry_over && tr("Carry Over"),
                ]
                  .filter(Boolean)
                  .join(" · ")}
                badge={resit.payment_status && <Badge status={resit.payment_status} />}
                facts={[
                  { label: tr("Attempts"), value: formatNumber(num(resit.attempts)) },
                  { label: tr("Balance"), value: money(resit.balance) },
                  { label: tr("Resit Score"), value: latestScore ?? tr("Not evaluated yet") },
                ]}
              />

              <Section title={tr("Student")}>
                <PersonCard
                  person={{ name: resit.student_name, username: resit.student_username }}
                  details={[resit.specialty_name, level]}
                />
              </Section>

              <Section title={tr("Failed exam")}>
                <Card padded>
                  <Row label={tr("Exam Name")}>{resit.exam_name ?? "—"}</Row>
                  <Row label={tr("Semester")}>{resit.semester ?? "—"}</Row>
                  <Row label={tr("Academic Year")}>{resit.academic_year ?? "—"}</Row>
                </Card>
              </Section>

              <Section title={tr("Resit fee")}>
                <FeeCard resit={resit} money={money} />
              </Section>

              <Section
                title={tr("Payments")}
                aside={
                  resit.transactions > 0 && (
                    <span className="font-size-xs text-iron-500">{formatNumber(num(resit.transactions))}</span>
                  )
                }
              >
                {payments?.length ? (
                  <Card>
                    {payments.map((payment, index) => (
                      <PaymentRow key={payment.id} payment={payment} money={money} last={index === payments.length - 1} />
                    ))}
                  </Card>
                ) : resit.transactions ? (
                  <EmptyLine>
                    {tr("{{transactions}} {{value}} · last on {{when}}", {
                      transactions: resit.transactions,
                      value: resit.transactions === 1 ? tr("payment") : tr("payments"),
                      when: when(resit.last_paid_at),
                    })}
                  </EmptyLine>
                ) : (
                  <EmptyLine><T>No payments yet</T></EmptyLine>
                )}
              </Section>

              <Section title={tr("Results")}>
                {marks?.length ? (
                  <Card>
                    {marks.map((mark, index) => (
                      <MarkRow
                        key={mark.id}
                        mark={mark}
                        attempt={marks.length - index}
                        latest={index === 0 && marks.length > 1}
                        last={index === marks.length - 1}
                      />
                    ))}
                  </Card>
                ) : latestScore ? (
                  <Card padded>
                    <Row label={tr("Resit Score")} strong>{latestScore}</Row>
                  </Card>
                ) : (
                  <EmptyLine><T>This resit has not been marked yet.</T></EmptyLine>
                )}
              </Section>

              <Section title={tr("History")}>
                <Card padded>
                  <Row label={tr("Created")}>{when(resit.created_at)}</Row>
                  <Row label={tr("Last updated")}>{when(resit.updated_at)}</Row>
                </Card>
              </Section>
            </div>
          )
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default ResitDetails;
