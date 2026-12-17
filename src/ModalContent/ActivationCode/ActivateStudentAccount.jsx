import { useRef, useState } from "react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import { useActivateStudentAccount } from "../../hooks/activationCode/useActivateStudentAccount";
import { useGetStudentActivationPreview } from "../../hooks/activationCode/useGetStudentActivationPreview";
import { activationCodeSchema } from "../../utils/validation";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button, { CloseButton } from "../../components/Buttons/Button";
import ProfileAvatar, { getInitials } from "../../components/Profile/ProfileAvatar";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { assetUrl } from "../../utils/assets";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import { Row, formatDate } from "../../DrawerContent/Finance/FeeTransactionDetails";
import { Notice } from "../AdditionalFees/DeleteFeeParts";

/*
 * Activates a student account for the student's school academic year.
 * The preview tells the admin which year the code is used for, when the
 * access ends (the year's end date), and why activation is refused when it
 * is (no year yet, already activated for this year, already subscribed).
 */

const DAY = "dd MMM yyyy";

function StudentCard({ student, fallback }) {
  const s = student ?? fallback ?? {};
  const name = s.name || [s.first_name, s.last_name].filter(Boolean).join(" ");
  const place = [s.specialty_name ?? s.specialty, s.level_name].filter(Boolean).join(" · ");
  return (
    <div className="border rounded-3 d-flex flex-row align-items-center gap-2 p-2">
      <ProfileAvatar
        src={[assetUrl(s.profile_picture), s.profile_picture_url]}
        initials={getInitials(s.first_name, s.last_name, name)}
        size="2.25rem"
        alt={name || ""}
      />
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="font-size-sm fw-semibold text-truncate">{name || "—"}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[s.username && `@${s.username}`, place].filter(Boolean).join(" · ") || "—"}
        </span>
      </div>
    </div>
  );
}

function YearCard({ year, expiresAt }) {
  if (!year) return null;
  return (
    <div className="border rounded-3 d-flex flex-column">
      <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2 border-bottom">
        <span className="font-size-sm fw-semibold">{year.name || "School year"}</span>
        {year.status && <Badge status={year.status} />}
      </div>
      <div className="d-flex flex-column gap-2 p-2">
        <Row label="Starts">{formatDate(year.start_date, DAY)}</Row>
        <Row label="Ends">{formatDate(year.end_date, DAY)}</Row>
        {expiresAt && (
          <Row label="Access until" strong>
            {formatDate(expiresAt, DAY)}
          </Row>
        )}
      </div>
    </div>
  );
}

function History({ items }) {
  if (!items?.length) return null;
  return (
    <section className="d-flex flex-column gap-2">
      <span className={SECTION_HEADING_CLASS}>Activations</span>
      <div className="border rounded-3 d-flex flex-column">
        {items.map((item, index) => (
          <div
            key={`${item.code}-${item.activated_at}`}
            className={`d-flex flex-row align-items-center gap-2 p-2 ${
              index < items.length - 1 ? "border-bottom" : ""
            }`}
          >
            <div className="d-flex flex-column overflow-hidden flex-grow-1">
              <span className="font-size-sm fw-semibold text-truncate">
                {item.school_year || "—"}
              </span>
              <span className="font-size-xs text-iron-500 text-truncate">
                {[item.code, `${formatDate(item.activated_at, DAY)} → ${formatDate(item.expires_at, DAY)}`]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </div>
            <Badge status={item.status} />
          </div>
        ))}
      </div>
    </section>
  );
}

function ActivateStudentAccount({ rowData, handleClose }) {
  const codeRef = useRef();
  const studentId = rowData?.id;
  const { data, isLoading, error } = useGetStudentActivationPreview(studentId);
  const preview = data?.data;
  const { mutate: activateAccount, isPending } = useActivateStudentAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Failed To Activate Student Account");
  const [code, setCode] = useState("");
  const [codeValid, setCodeValid] = useState(null);

  const canActivate = Boolean(preview?.can_activate);

  const handleActivateAccount = async () => {
    const valid = await codeRef.current?.triggerValidation();
    if (!valid || codeValid === false) {
      setClientError("Invalid Code", "The code should look like XXX-XXXXXXXX. Check it and try again.");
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
        <span className="font-size-sm fw-semibold">Activate Student Account</span>
        <CloseButton onClick={() => handleClose()} />
      </div>
      <div className="d-flex flex-column gap-3 p-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-0"
        />
        <StudentCard student={preview?.student} fallback={rowData} />

        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            <RectangleSkeleton width="100%" height="2rem" />
            <RectangleSkeleton width="100%" height="5rem" />
          </div>
        ) : error ? (
          <Notice>
            {error?.response?.data?.errors?.description ||
              "Could not check this student's academic year. Close and try again."}
          </Notice>
        ) : (
          <>
            {preview?.school_academic_year && (
              <section className="d-flex flex-column gap-2">
                <span className={SECTION_HEADING_CLASS}>Activates for</span>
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
                <span className={SECTION_HEADING_CLASS}>Activation code</span>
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
              <Notice>{preview?.reason || "This account cannot be activated right now."}</Notice>
            )}

            <History items={preview?.history} />
          </>
        )}
      </div>
      <div className="border-top p-2 d-flex flex-row align-items-center gap-2">
        <Button variant="secondary" className="w-50" onClick={handleClose}>
          Cancel
        </Button>
        <Button
          className="w-50"
          onClick={handleActivateAccount}
          loading={isPending}
          disabled={!canActivate}
        >
          Activate Account
        </Button>
      </div>
    </div>
  );
}
export default ActivateStudentAccount;
