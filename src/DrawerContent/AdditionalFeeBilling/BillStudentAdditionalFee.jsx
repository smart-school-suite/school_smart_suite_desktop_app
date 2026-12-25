import { useMemo } from "react";
import { useCreateStudentAdditionalFee } from "../../hooks/additionalFee/useCreateStudentAdditionalFee";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { BilledStudentRow, BillingFeeFields, useBillingFeeForm } from "./BillingFeeFields";
import T, { tr } from "../../i18n/T";

function BillStudentAdditionalFees({ handleClose, drawerData }) {
  const student = drawerData ?? {};
  const students = useMemo(() => (student.id ? [student] : []), [student]);

  const { mutate: createAdditionalFee, isPending } = useCreateStudentAdditionalFee(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Bill Student Additional Fee"));
  const form = useBillingFeeForm({ students, clearFormError });

  const handleSubmit = () => {
    const problems = form.validate();
    if (problems.length > 0) {
      setClientError(tr("Check The Billing Details"), problems);
      return;
    }
    clearFormError();
    createAdditionalFee(form.feeFor(student), { onError: handleServerError });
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
            <div className="border rounded-3">
              {student.id ? (
                <BilledStudentRow student={student} form={form} />
              ) : (
                <span className="d-block p-2 font-size-sm text-iron-500"><T>No student selected.</T></span>
              )}
            </div>
          </section>

          <BillingFeeFields form={form} />
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={handleSubmit} loading={isPending} disabled={!student.id}>
              <T>Bill Student</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default BillStudentAdditionalFees;
