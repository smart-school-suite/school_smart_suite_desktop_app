import { CalendarClock } from "lucide-react";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { Card, Section } from "../../components/Details/DrawerParts";
import { useActivateTeacherAccount } from "../../hooks/activationCode/useActivateTeacherAccount";
import { useGetTeacherActivationPreview } from "../../hooks/activationCode/useGetTeacherActivationPreview";
import { useFormError } from "../../hooks/form/useFormError";
import { ActivationHistory, DAY, PersonCard } from "../../ModalContent/ActivationCode/ActivationParts";
import { Notice } from "../../ModalContent/AdditionalFees/DeleteFeeParts";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { ActivationCodeSection, ActivationFooter, useActivationCodeChoice } from "./ActivationCodePicker";
import { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

function SubscriptionCard({ days, startsAt, expiresAt }) {
  return (
    <Card>
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
        <span className="d-inline-flex align-items-center gap-2 font-size-sm fw-semibold">
          <CalendarClock size={15} className="text-iron-500" aria-hidden="true" />
          {tr("{{count}} days", { count: days })}
        </span>
        <span className="font-size-xs text-iron-500">{tr("from today")}</span>
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <Row label={tr("Starts")}>{formatDate(startsAt, DAY)}</Row>
        <Row label={tr("Access until")} strong>
          {formatDate(expiresAt, DAY)}
        </Row>
      </div>
    </Card>
  );
}

function ActivateTeacherAccount({ drawerData, handleClose }) {
  const teacher = drawerData ?? {};
  const teacherId = teacher.id;
  const { data, isLoading, error } = useGetTeacherActivationPreview(teacherId);
  const { mutate: activateAccount, isPending } = useActivateTeacherAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Teacher Account"));
  const choice = useActivationCodeChoice("teacher", { setClientError, clearFormError });
  const preview = data?.data;
  const canActivate = Boolean(preview?.can_activate);
  const days = preview?.duration_days ?? 365;

  const handleActivate = async () => {
    const activationCode = await choice.resolveCode();
    if (!activationCode) return;
    activateAccount({ activation_code: activationCode, teacher_id: teacherId }, { onError: handleServerError });
  };

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        <div className="d-flex flex-column gap-3">
          <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-0" />

          <Section title={tr("Teacher account")}>
            <PersonCard person={preview?.teacher ?? teacher} details={[preview?.teacher?.email ?? teacher.email]} />
          </Section>

          {isLoading ? (
            <div className="d-flex flex-column gap-2">
              <RectangleSkeleton width="30%" height="0.7rem" />
              <RectangleSkeleton width="100%" height="5rem" />
              <RectangleSkeleton width="30%" height="0.7rem" />
              <RectangleSkeleton width="100%" height="9rem" />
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
                  <Section title={tr("Subscription")}>
                    <SubscriptionCard days={days} startsAt={preview?.starts_at} expiresAt={preview?.expires_at} />
                    <span className="font-size-xs text-iron-500">
                      {tr("Teacher access always lasts {{count}} days from the day the code is used, whatever the academic year.", { count: days })}
                    </span>
                  </Section>
                  <ActivationCodeSection
                    choice={choice}
                    emptyText={tr("Your school has no unused teacher codes. Buy codes from Activation Codes, or type a code you have.")}
                  />
                </>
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
export default ActivateTeacherAccount;
