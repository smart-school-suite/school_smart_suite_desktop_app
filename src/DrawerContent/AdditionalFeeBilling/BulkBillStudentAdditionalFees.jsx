import { useMemo } from "react";
import { useBulkBillStudentAdditionalFee } from "../../hooks/additionalFee/useBulkBillStudentAdditionalFee";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import {
  BilledStudentRow,
  BillingFeeFields,
  plural,
  useBillingFeeForm,
} from "./BillingFeeFields";
import T, { tr } from "../../i18n/T";

function BulkBillStudentAdditionalFee({ handleClose, drawerData }) {
  const { selectedStudents, resetAll } = drawerData ?? {};
  const students = useMemo(() => selectedStudents ?? [], [selectedStudents]);

  const { mutate: billStudents, isPending } = useBulkBillStudentAdditionalFee(handleClose, resetAll);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bulk Bill Student Additional Fee"));
  const form = useBillingFeeForm({ students, clearFormError });
  const { money, total, studentCount, categoryTitle } = form;
  const owingCount = students.filter((s) => form.owingFor(s)).length;

  const handleSubmit = () => {
    const problems = form.validate();
    if (problems.length > 0) {
      setClientError(tr("Check The Billing Details"), problems);
      return;
    }
    clearFormError();
    billStudents(
      { fee_details: students.map(form.feeFor) },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <div className="drawer-content px-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <section className="d-flex flex-column gap-2">
            <span className={SECTION_HEADING_CLASS}><T>Billing</T></span>
            <div className="border rounded-3 d-flex flex-column">
              <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom font-size-sm">
                <span>{plural(studentCount, "student")}</span>
                <span className="text-iron-500">
                  <T>Total</T> <span className="fw-semibold text-body">{money(total)}</span>
                </span>
              </div>
              {studentCount === 0 && (
                <span className="p-2 font-size-sm text-iron-500"><T>No students selected.</T></span>
              )}
              <div className="overflow-auto" style={{ maxHeight: "15rem" }}>
                {students.map((student, index) => (
                  <BilledStudentRow
                    key={student.id}
                    student={student}
                    form={form}
                    className={index < studentCount - 1 ? "border-bottom" : ""}
                  />
                ))}
              </div>
            </div>
            {owingCount > 0 && (
              <div className="bg-old-lace-50 text-old-lace-600 rounded-3 p-2 font-size-sm">
                {plural(owingCount, "student")} already {owingCount === 1 ? "owes" : "owe"} a{" "}
                {categoryTitle} fee. Billing adds a second charge; deselect{" "}
                {owingCount === 1 ? "that student" : "those students"} if that isn&apos;t intended.
              </div>
            )}
          </section>

          <BillingFeeFields
            form={form}
            amountLabel={<><T>Amount</T> <span className="text-iron-400">(per student)</span></>}
          />
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={handleSubmit} loading={isPending} disabled={studentCount === 0}>
              {studentCount > 0 ? `Bill ${plural(studentCount, "Student")}` : tr("Bill Students")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BulkBillStudentAdditionalFee;
