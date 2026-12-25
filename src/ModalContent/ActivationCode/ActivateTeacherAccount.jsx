import { useRef, useState } from "react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { useActivateTeacherAccount } from "../../hooks/activationCode/useActivateTeacherAccount";
import { useGetTeacherActivationPreview } from "../../hooks/activationCode/useGetTeacherActivationPreview";
import { activationCodeSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import { Notice } from "../AdditionalFees/DeleteFeeParts";
import { ActivationHistory, DAY, PersonCard } from "./ActivationParts";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

/*
 * Activates a teacher account. Unlike students, teachers are not tied to an
 * academic year: access lasts 365 days from the day the code is redeemed.
 */
function ActivateTeacherAccount({ rowData, handleClose }) {
  const codeRef = useRef();
  const teacherId = rowData?.id;
  const { data, isLoading, error } = useGetTeacherActivationPreview(teacherId);
  const preview = data?.data;
  const { mutate: activateAccount, isPending } = useActivateTeacherAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Teacher Account"));
  const [code, setCode] = useState("");
  const [codeValid, setCodeValid] = useState(null);

  const canActivate = Boolean(preview?.can_activate);
  const days = preview?.duration_days ?? 365;

  const handleActivateAccount = async () => {
    const valid = await codeRef.current?.triggerValidation();
    if (!valid || codeValid === false) {
      setClientError(tr("Invalid Code"), tr("The code should look like XXX-XXXXXXXX. Check it and try again."));
      return;
    }
    clearFormError();
    activateAccount(
      { activation_code: code.trim().toUpperCase(), teacher_id: teacherId },
      { onError: handleServerError },
    );
  };

  return (
    <div className="w-100 d-flex flex-column">
      <div
        className="border-bottom rounded-top-4 p-2 d-flex flex-row align-items-center justify-content-between"
        style={{ background: "#f9f9f9" }}
      >
        <span className="font-size-sm fw-semibold"><T>Activate Teacher Account</T></span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-3 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <PersonCard person={preview?.teacher ?? rowData} details={[preview?.teacher?.email ?? rowData?.email]} />

        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            <RectangleSkeleton width="100%" height="2rem" />
            <RectangleSkeleton width="100%" height="5rem" />
          </div>
        ) : error ? (
          <Notice>
            {translateServer(error?.response?.data?.errors?.description) ||
              tr("Could not check this teacher's subscription. Close and try again.")}
          </Notice>
        ) : (
          <>
            {canActivate ? (
              <>
                <section className="d-flex flex-column gap-2">
                  <span className={SECTION_HEADING_CLASS}><T>Subscription</T></span>
                  <div className="border rounded-3 d-flex flex-column">
                    <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
                      <span className="font-size-sm fw-semibold">{days} days</span>
                      <span className="font-size-xs text-iron-500">from today</span>
                    </div>
                    <div className="d-flex flex-column gap-2 p-2">
                      <Row label={tr("Starts")}>{formatDate(preview?.starts_at, DAY)}</Row>
                      <Row label={tr("Access until")} strong>
                        {formatDate(preview?.expires_at, DAY)}
                      </Row>
                    </div>
                  </div>
                  <span className="font-size-xs text-iron-500">
                    Teacher access always lasts {days} days from the day the code is used, whatever
                    the academic year.
                  </span>
                </section>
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
              </>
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
export default ActivateTeacherAccount;
