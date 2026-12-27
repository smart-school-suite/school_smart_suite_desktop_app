import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { Card, Section } from "../../components/Details/DrawerParts";
import { useActivateStudentAccount } from "../../hooks/activationCode/useActivateStudentAccount";
import { useGetStudentActivationPreview } from "../../hooks/activationCode/useGetStudentActivationPreview";
import { useFormError } from "../../hooks/form/useFormError";
import { ActivationHistory, DAY, PersonCard } from "../../ModalContent/ActivationCode/ActivationParts";
import { Notice } from "../../ModalContent/AdditionalFees/DeleteFeeParts";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { ActivationCodeSection, ActivationFooter, useActivationCodeChoice } from "./ActivationCodePicker";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

function YearCard({ year, expiresAt }) {
  if (!year) return null;
  return (
    <Card>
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
    </Card>
  );
}

function ActivateStudentAccount({ drawerData, handleClose }) {
  const student = drawerData ?? {};
  const studentId = student.id;
  const { data, isLoading, error } = useGetStudentActivationPreview(studentId);
  const { mutate: activateAccount, isPending } = useActivateStudentAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Student Account"));
  const choice = useActivationCodeChoice("student", { setClientError, clearFormError });
  const preview = data?.data;
  const canActivate = Boolean(preview?.can_activate);

  const handleActivate = async () => {
    const activationCode = await choice.resolveCode();
    if (!activationCode) return;
    activateAccount({ activation_code: activationCode, student_id: studentId }, { onError: handleServerError });
  };

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        <div className="d-flex flex-column gap-3">
          <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-0" />

          <Section title={tr("Student")}>
            <PersonCard
              person={preview?.student ?? student}
              details={[
                preview?.student?.specialty_name ?? student.specialty,
                preview?.student?.level_name ?? student.level_name,
              ]}
            />
          </Section>

          {isLoading ? (
            <div className="d-flex flex-column gap-2">
              <RectangleSkeleton width="30%" height="0.7rem" />
              <RectangleSkeleton width="100%" height="6rem" />
              <RectangleSkeleton width="30%" height="0.7rem" />
              <RectangleSkeleton width="100%" height="9rem" />
            </div>
          ) : error ? (
            <Notice>
              {translateServer(error?.response?.data?.errors?.description) ||
                tr("Could not check this student's academic year. Close and try again.")}
            </Notice>
          ) : (
            <>
              {preview?.school_academic_year && (
                <Section title={tr("Activates for")}>
                  <YearCard year={preview.school_academic_year} expiresAt={preview.expires_at} />
                  {canActivate && (
                    <span className="font-size-xs text-iron-500">
                      <T>Access ends with this school year. Once a student is activated, the year's dates are locked.</T>
                    </span>
                  )}
                </Section>
              )}

              {canActivate ? (
                <ActivationCodeSection
                  choice={choice}
                  emptyText={tr("Your school has no unused student codes. Buy codes from Activation Codes, or type a code you have.")}
                />
              ) : (
                <Notice>{translateServer(preview?.reason) || tr("This account cannot be activated right now.")}</Notice>
              )}

              <ActivationHistory items={preview?.history} />
            </>
          )}
        </div>
      </div>
      <ActivationFooter
        choice={choice}
        canActivate={canActivate}
        onCancel={handleClose}
        onActivate={handleActivate}
        loading={isPending}
        disabled={isLoading}
      />
    </>
  );
}
export default ActivateStudentAccount;
