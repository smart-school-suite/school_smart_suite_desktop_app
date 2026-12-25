import { Badge } from "@/components/Renderer/badges";
import { useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetResitDetails } from "../../hooks/studentResit/useGetResitDetails";
import { formatDate, formatNumber } from "../../utils/functions";


import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
const when = (value, fallback = "-") => (value ? formatDate(value) : fallback);

function detailRows(resit, currency) {
  const money = (value) => `${formatNumber(parseFloat(value ?? 0))} ${currency}`.trim();
  const level = [resit.level_name, resit.level_number && `(${resit.level_number})`].filter(Boolean).join(" ");
  const score =
    resit.resit_score == null
      ? tr("Not evaluated yet")
      : [resit.resit_score, resit.resit_grade && `· ${resit.resit_grade}`, resit.resit_grade_status && `· ${resit.resit_grade_status}`]
          .filter(Boolean)
          .join(" ");

  return [
    { label: tr("Student Name"), value: resit.student_name ?? "-" },
    { label: tr("Username"), value: resit.student_username ? `@${resit.student_username}` : "-" },
    { label: tr("Course Title"), value: resit.course_title ?? "-" },
    { label: tr("Course Code"), value: resit.course_code ?? "-" },
    { label: tr("Course Credit"), value: resit.course_credit ?? "-" },
    { label: tr("Exam Name"), value: resit.exam_name ?? "-" },
    { label: tr("Semester"), value: resit.semester ?? "-" },
    { label: tr("Academic Year"), value: resit.academic_year ?? "-" },
    { label: tr("Specialty Name"), value: resit.specialty_name ?? "-" },
    { label: tr("Level"), value: level || "-" },
    { label: tr("Carry Over"), value: resit.is_carry_over ? tr("Yes") : tr("No") },
    { label: tr("Attempts"), value: resit.attempts ?? 0 },
    { label: tr("Resit Fee"), value: money(resit.resit_fee) },
    // amount_paid and balance are for the current attempt: a failed resit is paid again.
    { label: tr("Amount Paid"), value: money(resit.amount_paid) },
    { label: tr("Balance"), value: money(resit.balance) },
    ...(resit.total_paid != null && Number(resit.total_paid) !== Number(resit.amount_paid)
      ? [{ label: tr("Paid Across All Attempts"), value: money(resit.total_paid) }]
      : []),
    { label: tr("Payment Status"), value: <Badge status={resit.payment_status} /> },
    {
      label: tr("Payments"),
      value: resit.transactions
        ? tr("{{transactions}} {{value}} · last on {{when}}", { transactions: resit.transactions, value: resit.transactions === 1 ? tr("payment") : tr("payments"), when: when(resit.last_paid_at) })
        : tr("No payments yet"),
    },
    { label: tr("Resit Score"), value: score },
    { label: tr("Updated At"), value: when(resit.updated_at) },
    { label: tr("Created At"), value: when(resit.created_at) },
  ];
}

/** A student's resit, laid out like the specialty details drawer. */
function ResitDetails({ drawerData, handleClose }) {
  const user = useSelector((state) => state.auth.user);
  const currency = user?.schoolDetails?.school?.country?.currency ?? "";
  const { data, isLoading, error } = useGetResitDetails(drawerData?.id);
  const resit = data?.data;

  return (
    <div className="font-size-sm d-flex flex-column gap-4 pt-2" style={{ flex: 1, minHeight: 0 }}>
      {isLoading ? (
        <div className="d-flex flex-column gap-4 ps-2">
          {[...Array(8)].map((_, index) => (
            <div className="d-flex gap-1 flex-column" key={index}>
              <RectangleSkeleton height="1dvh" width="15%" />
              <RectangleSkeleton height="1dvh" width="100%" />
            </div>
          ))}
        </div>
      ) : error ? (
        <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title)}
          description={translateServer(error?.response?.data?.errors?.description)}
        />
      ) : (
        resit && (
          <>
            <div className="drawer-content px-2">
              {detailRows(resit, currency).map((row, index) => (
                <div key={row.label}>
                  {index > 0 && <hr />}
                  <div className="d-flex align-items-center justify-content-between my-1 w-100">
                    <div className="py-2 d-flex flex-column align-items-start gap-1">
                      <span className="text-iron-500">{row.label}</span>
                      <span>{row.value}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
                <div className="d-flex flex-row align-items-center justify-content-between py-3 px-2">
                  <Button variant="ghost" onClick={() => handleClose?.()}>
                    <T>Close</T>
                  </Button>
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
export default ResitDetails;
