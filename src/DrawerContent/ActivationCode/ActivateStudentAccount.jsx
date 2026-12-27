import { Check, KeyRound, Search, Ticket } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { TextInput } from "../../components/FormComponents/InputComponents";
import Button from "../../components/Buttons/Button";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { Badge } from "../../components/Renderer/badges";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { Card, EmptyLine, Section } from "../../components/Details/DrawerParts";
import { useActivateStudentAccount } from "../../hooks/activationCode/useActivateStudentAccount";
import { useGetActivationCodes } from "../../hooks/activationCode/useGetActivationCode";
import { useGetStudentActivationPreview } from "../../hooks/activationCode/useGetStudentActivationPreview";
import { useFormError } from "../../hooks/form/useFormError";
import { ActivationHistory, DAY, PersonCard } from "../../ModalContent/ActivationCode/ActivationParts";
import { Notice } from "../../ModalContent/AdditionalFees/DeleteFeeParts";
import { activationCodeSchema } from "../../utils/validation";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const PREVIEW_COUNT = 5;
const MANUAL = "manual";

const expiryTime = (code) => (code.expires_at ? new Date(code.expires_at).getTime() : Number.POSITIVE_INFINITY);

const isAvailableStudentCode = (code, now) =>
  code.code_type === "student" &&
  code.used_status === "unused" &&
  code.status !== "expired" &&
  (!code.expires_at || new Date(code.expires_at).getTime() > now);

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

function CodeOption({ code, selected, onSelect, soonest }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`w-100 text-start border-0 border-bottom d-flex flex-row align-items-center gap-2 p-2 transition-all ${
        selected ? "bg-primary-50" : "bg-transparent hover-bg-iron-50"
      }`}
    >
      <span
        className={`d-grid flex-shrink-0 rounded-circle ${selected ? "primary-background text-white" : "border"}`}
        style={{ width: "1.125rem", height: "1.125rem", placeItems: "center" }}
        aria-hidden="true"
      >
        {selected && <Check size={12} strokeWidth={3} />}
      </span>
      <span className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-semibold text-truncate tabular-nums" style={{ letterSpacing: "0.04em" }}>
          {code.code}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[
            tr("Bought {{date}}", { date: formatDate(code.created_at, DAY) }),
            code.expires_at
              ? tr("expires {{date}}", { date: formatDate(code.expires_at, DAY) })
              : tr("never expires"),
          ].join(" · ")}
        </span>
      </span>
      {soonest && (
        <span className="flex-shrink-0 font-size-xs fw-medium text-primary-600">
          <T>Expires first</T>
        </span>
      )}
    </button>
  );
}

function CodePicker({ codes, isLoading, selectedId, onSelect, manual }) {
  const [query, setQuery] = useState("");
  const [showAll, setShowAll] = useState(false);
  const filtered = useMemo(() => {
    const needle = query.trim().toUpperCase();
    return needle ? codes.filter((code) => String(code.code).toUpperCase().includes(needle)) : codes;
  }, [codes, query]);
  const shown = showAll || query ? filtered : filtered.slice(0, PREVIEW_COUNT);
  const hidden = filtered.length - shown.length;

  if (isLoading) {
    return (
      <Card padded>
        {[...Array(3)].map((_, index) => (
          <RectangleSkeleton key={index} width="100%" height="2.25rem" />
        ))}
      </Card>
    );
  }

  return (
    <div className="d-flex flex-column gap-2">
      {codes.length > PREVIEW_COUNT && (
        <label className="border rounded-3 d-flex flex-row align-items-center gap-2 px-2 py-1">
          <Search size={14} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
          <input
            className="border-0 bg-transparent w-100 font-size-sm outline-none"
            style={{ color: "inherit" }}
            placeholder={tr("Find a code")}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      )}
      <Card className="overflow-hidden">
        <div role="radiogroup" aria-label={tr("Available codes")} className="d-flex flex-column">
          {shown.map((code, index) => (
            <CodeOption
              key={code.id}
              code={code}
              selected={selectedId === code.id}
              onSelect={() => onSelect(code.id)}
              soonest={index === 0 && !query && Boolean(code.expires_at)}
            />
          ))}
          {!shown.length && query && (
            <span className="p-2 border-bottom text-iron-500">
              {tr("No code matches “{{query}}”.", { query })}
            </span>
          )}
          {hidden > 0 && (
            <button
              type="button"
              className="border-0 border-bottom bg-transparent p-2 font-size-xs fw-medium text-primary-600 hover-bg-iron-50"
              onClick={() => setShowAll(true)}
            >
              {tr("Show {{count}} more", { count: hidden })}
            </button>
          )}
          <button
            type="button"
            role="radio"
            aria-checked={selectedId === MANUAL}
            onClick={() => onSelect(MANUAL)}
            className={`w-100 text-start border-0 d-flex flex-row align-items-center gap-2 p-2 transition-all ${
              selectedId === MANUAL ? "bg-primary-50" : "bg-transparent hover-bg-iron-50"
            }`}
          >
            <span
              className={`d-grid flex-shrink-0 rounded-circle ${selectedId === MANUAL ? "primary-background text-white" : "border"}`}
              style={{ width: "1.125rem", height: "1.125rem", placeItems: "center" }}
              aria-hidden="true"
            >
              {selectedId === MANUAL && <Check size={12} strokeWidth={3} />}
            </span>
            <span className="d-flex flex-column overflow-hidden flex-grow-1">
              <span className="fw-medium"><T>Type a code instead</T></span>
              <span className="font-size-xs text-iron-500"><T>For a code that isn't listed here.</T></span>
            </span>
            <KeyRound size={15} className="text-iron-400 flex-shrink-0" aria-hidden="true" />
          </button>
        </div>
        {selectedId === MANUAL && <div className="p-2 border-top">{manual}</div>}
      </Card>
    </div>
  );
}

function ActivateStudentAccount({ drawerData, handleClose }) {
  const student = drawerData ?? {};
  const studentId = student.id;
  const codeRef = useRef();
  const { data, isLoading, error } = useGetStudentActivationPreview(studentId);
  const { data: codesData, isLoading: codesLoading } = useGetActivationCodes();
  const { mutate: activateAccount, isPending } = useActivateStudentAccount(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Student Account"));
  const [selectedId, setSelectedId] = useState(null);
  const [manualCode, setManualCode] = useState("");
  const [manualValid, setManualValid] = useState(null);
  const preview = data?.data;
  const canActivate = Boolean(preview?.can_activate);

  const codes = useMemo(() => {
    const now = Date.now();
    return (Array.isArray(codesData?.data) ? codesData.data : [])
      .filter((code) => isAvailableStudentCode(code, now))
      .sort((a, b) => expiryTime(a) - expiryTime(b) || String(a.created_at).localeCompare(String(b.created_at)));
  }, [codesData]);

  useEffect(() => {
    if (codesLoading || selectedId) return;
    setSelectedId(codes[0]?.id ?? MANUAL);
  }, [codesLoading, codes, selectedId]);

  const selectedCode = codes.find((code) => code.id === selectedId);

  const handleActivate = async () => {
    clearFormError();
    let activationCode = selectedCode?.code;
    if (selectedId === MANUAL) {
      const valid = await codeRef.current?.triggerValidation();
      if (!valid || manualValid === false) {
        setClientError(tr("Invalid Code"), tr("The code should look like XXX-XXXXXXXX. Check it and try again."));
        return;
      }
      activationCode = manualCode.trim().toUpperCase();
    }
    if (!activationCode) {
      setClientError(tr("No code selected"), tr("Pick one of your available codes, or type a code."));
      return;
    }
    activateAccount({ activation_code: activationCode, student_id: studentId }, { onError: handleServerError });
  };

  const manualInput = (
    <TextInput
      placeholder="XXX-XXXXXXXX"
      onChange={(value) => {
        clearFormError();
        setManualCode(value);
      }}
      onValidationChange={setManualValid}
      validationSchema={activationCodeSchema({ required: true })}
      ref={codeRef}
      value={manualCode}
    />
  );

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
                <Section
                  title={tr("Activation code")}
                  aside={
                    !codesLoading && (
                      <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500">
                        <Ticket size={12} aria-hidden="true" />
                        {tr("{{count}} available", { count: codes.length })}
                      </span>
                    )
                  }
                >
                  {!codesLoading && !codes.length && (
                    <EmptyLine>
                      <T>Your school has no unused student codes. Buy codes from Activation Codes, or type a code you have.</T>
                    </EmptyLine>
                  )}
                  <CodePicker
                    codes={codes}
                    isLoading={codesLoading}
                    selectedId={selectedId}
                    onSelect={(id) => {
                      clearFormError();
                      setSelectedId(id);
                    }}
                    manual={manualInput}
                  />
                </Section>
              ) : (
                <Notice>{translateServer(preview?.reason) || tr("This account cannot be activated right now.")}</Notice>
              )}

              <ActivationHistory items={preview?.history} />
            </>
          )}
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-between gap-2 w-100 p-2 border-top">
          <span className="font-size-xs text-iron-500 text-truncate">
            {canActivate && selectedCode ? tr("Uses {{code}}", { code: selectedCode.code }) : ""}
          </span>
          <div className="d-flex flex-row align-items-center gap-2 flex-shrink-0">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={handleActivate} loading={isPending} disabled={!canActivate || isLoading || !selectedId}>
              <T>Activate Account</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ActivateStudentAccount;
