import { useRef, useState } from "react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { useActivateStudentAccount } from "../../hooks/activationCode/useActivateStudentAccount";
import { useGetStudentActivationPreview } from "../../hooks/activationCode/useGetStudentActivationPreview";
import { activationCodeSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import { Notice } from "../AdditionalFees/DeleteFeeParts";
import { ActivationHistory, DAY, PersonCard } from "./ActivationParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/*
 * Activates a student account for the student's school academic year.
 * The preview tells the admin which year the code is used for, when the
 * access ends (the year's end date), and why activation is refused when it
 * is (no year yet, already activated for this year, already subscribed).
 */

function YearCard({ year, expiresAt }) {
  if (!year) return null;
  return (
    <div className="border rounded-3 d-flex flex-column">
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
        <span className="font-size-sm fw-semibold">{year.name || tr("School year")}</span>
        {year.status && <Badge status={year.status} />}
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <Row label={tr("Starts")}>{formatDate(year.start_date, DAY)}</Row>
        <Row label={tr("Ends")}>{formatDate(year.end_date, DAY)}</Row>
        {expiresAt && (
          <Row label={tr("Access until")} strong>
            {formatDate(expiresAt, DAY)}
          </Row>
        )}
      </div>
    </div>
  );
}

function ActivateStudentAccount({ rowData, handleClose }) {
  const codeRef = useRef();
  const studentId = rowData?.id;
  const { data, isLoading, error } = useGetStudentActivationPreview(studentId);
  const preview = data?.data;
  const { mutate: activateAccount, isPending } = useActivateStudentAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Student Account"));
  const [code, setCode] = useState("");
  const [codeValid, setCodeValid] = useState(null);

  const canActivate = Boolean(preview?.can_activate);

  const handleActivateAccount = async () => {
    const valid = await codeRef.current?.triggerValidation();
    if (!valid || codeValid === false) {
      setClientError(tr("Invalid Code"), tr("The code should look like XXX-XXXXXXXX. Check it and try again."));
      return;
    }
    clearFormError();
    activateAccount(
      { activation_code: code.trim().toUpperCase(), student_id: studentId },
      { onError: handleServerError },
    );
  };

  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold"><T>Activate Student Account</T></span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-3 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <PersonCard
          person={preview?.student ?? rowData}
          details={[
            preview?.student?.specialty_name ?? rowData?.specialty,
            preview?.student?.level_name ?? rowData?.level_name,
          ]}
        />

        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            <RectangleSkeleton width="100%" height="2rem" />
            <RectangleSkeleton width="100%" height="5rem" />
          </div>
        ) : error ? (
          <Notice>
            {translateServer(error?.response?.data?.errors?.description) ||
              tr("Could not check this student's academic year. Close and try again.")}
          </Notice>
        ) : (
          <>
            {preview?.school_academic_year && (
              <section className="d-flex flex-column gap-2">
                <span className={SECTION_HEADING_CLASS}><T>Activates for</T></span>
                <YearCard year={preview.school_academic_year} expiresAt={preview.expires_at} />
                {canActivate && (
                  <span className="font-size-xs text-iron-500">
                    Access ends with this school year. Once a student is activated, the
                    year&apos;s dates are locked.
                  </span>
                )}
              </section>
            )}

            {canActivate ? (
              <section className="d-flex flex-column gap-2">
                <span className={SECTION_HEADING_CLASS}><T>Activation code</T></span>
                <TextInput
                    placeholder={"XXX-XXXXXXXX"}
                    onChange={(value) => {
                      clearFormError();
                      setCode(value);
                    }}
                    onValidationChange={setCodeValid}
                    validationSchema={activationCodeSchema({ required: true })}
                    ref={codeRef}
                    value={code}
                  />
              </section>
            ) : (
              <Notice>{preview?.reason || tr("This account cannot be activated right now.")}</Notice>
            )}

            <ActivationHistory items={preview?.history} />
          </>
        )}
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button
          className="w-50"
          onClick={handleActivateAccount}
          loading={isPending}
          disabled={!canActivate}
        >
          <T>Activate Account</T>
        </Button>
      </div>
    </div>
  );
}
export default ActivateStudentAccount;
