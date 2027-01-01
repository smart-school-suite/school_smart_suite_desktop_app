import { format } from "date-fns";
import { Check, Undo2, UserRoundX } from "lucide-react";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import Button from "../../components/Buttons/Button";
import { FlowFooter, FlowNote, FlowStep } from "../../components/CreationFlow/CreationFlow";
import { DAY, DetailsSkeleton, Fact, Section, show } from "../../components/Details/DetailParts";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import QueryErrorState from "../../components/errors/QueryErrorState";
import { DateInput, TextInput } from "../../components/FormComponents/InputComponents";
import CustomModal from "../../components/Modals/Modal";
import { Badge, BADGE_VARIANT } from "../../components/Renderer/badges";
import EnrollmentHistory from "../../components/Student/EnrollmentHistory";
import { branchLabel, TransferStatusBadge, TransferStudentCard } from "../../components/Student/TransferParts";
import { useFormError } from "../../hooks/form/useFormError";
import { useApproveTransferRequest } from "../../hooks/studentTransfer/useApproveTransferRequest";
import { useGetTransferRequest } from "../../hooks/studentTransfer/useGetTransferRequest";
import CancelTransferRequest from "../../ModalContent/StudentTransfer/CancelTransferRequest";
import RejectTransferRequest from "../../ModalContent/StudentTransfer/RejectTransferRequest";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { MODAL_SIZE } from "@/constants/ui";
import { formatDate, Row } from "../Finance/FeeTransactionDetails";
import { BatchTiles, ChoiceChips, Field, SpecialtyCard } from "../Student/CreateStudent";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const ignore = () => {};
const today = () => format(new Date(), "yyyy-MM-dd");
const placementLabel = (placement) =>
  placement ? [placement.specialty, placement.level, placement.academic_year].filter(Boolean).join(" · ") : null;

const RESULT_STATUS = {
  passed: BADGE_VARIANT.SUCCESS,
  failed: BADGE_VARIANT.DANGER,
};

/** A list of rows inside one bordered card, or a muted line when empty. */
function CardList({ items, empty, render }) {
  if (!items?.length) return <span className="border rounded-3 p-2 text-iron-500">{empty}</span>;
  return (
    <ul className="list-unstyled m-0 border rounded-3 d-flex flex-column">
      {items.map((item, index) => (
        <li key={item.id ?? index} className={`p-2 d-flex flex-column gap-1 ${index < items.length - 1 ? "border-bottom" : ""}`}>
          {render(item)}
        </li>
      ))}
    </ul>
  );
}

/** Everything about the student that the receiving school decides on. */
function Dossier({ dossier, currency }) {
  const { profile = {}, current, guardian, enrollments = [], results = [], resits = [], fees = {} } = dossier;
  const money = (value) => formatMoney(value ?? 0, currency);
  const feeRows = [
    ...(fees.tuition ?? []).map((fee) => ({ ...fee, label: tr("Tuition"), detail: [fee.school_branch, fee.academic_year].filter(Boolean).join(" · ") })),
    ...(fees.registration ?? []).map((fee) => ({ ...fee, label: tr("Registration"), detail: fee.school_branch })),
    ...(fees.additional ?? []).map((fee) => ({ ...fee, label: fee.reason || tr("Additional fee"), detail: fee.school_branch })),
  ];

  return (
    <>
      <Section title={tr("Studies now")}>
        <div className="border rounded-3 d-flex flex-column gap-2 p-2">
          <Row label={tr("School")}>{show(branchLabel(current ? { school_name: current.school_name, name: current.school_branch } : null))}</Row>
          <Row label={tr("Specialty")}>{show(current?.specialty)}</Row>
          <Row label={tr("Level")}>{show(current?.level)}</Row>
          <Row label={tr("Department")}>{show(current?.department)}</Row>
          <Row label={tr("Academic year")}>{show(current?.academic_year)}</Row>
          <Row label={tr("Batch")}>{show(current?.batch)}</Row>
          <Row label={tr("Enrolled")}>{formatDate(current?.enrolled_at, DAY)}</Row>
        </div>
      </Section>

      <Section title={tr("Enrolment history")}>
        <EnrollmentHistory enrollments={enrollments} />
      </Section>

      <Section title={tr("Results")}>
        <CardList
          items={results}
          empty={tr("No exam results recorded.")}
          render={(result) => (
            <>
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="fw-semibold text-truncate">{[translateServer(result.exam), result.semester].filter(Boolean).join(" · ") || "—"}</span>
                {result.status && <Badge status={result.status} variant={RESULT_STATUS[result.status]} />}
              </div>
              <span className="text-iron-600">
                {tr("GPA {{gpa}} · Total {{total}}", { gpa: show(result.gpa), total: show(result.total_score) })}
              </span>
              <span className="font-size-xs text-iron-500">
                {[result.school_branch, result.specialty, result.level, result.exam_date && formatDate(result.exam_date, DAY)].filter(Boolean).join(" · ")}
              </span>
            </>
          )}
        />
      </Section>

      <Section title={tr("Resits")}>
        <CardList
          items={resits}
          empty={tr("No resits.")}
          render={(resit) => (
            <>
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="fw-semibold text-truncate">{[resit.course_code, resit.course_title].filter(Boolean).join(" · ")}</span>
                {resit.payment_status && <Badge status={resit.payment_status} />}
              </div>
              <span className="font-size-xs text-iron-500">
                {[resit.school_branch, translateServer(resit.exam), resit.attempts === 1 ? tr("1 attempt") : tr("{{count}} attempts", { count: resit.attempts ?? 0 }), resit.carry_over && tr("Carry-over")]
                  .filter(Boolean)
                  .join(" · ")}
              </span>
            </>
          )}
        />
      </Section>

      <Section title={tr("Fees")}>
        <CardList
          items={feeRows}
          empty={tr("No fees recorded.")}
          render={(fee) => (
            <>
              <div className="d-flex flex-row align-items-center justify-content-between gap-2">
                <span className="fw-semibold text-truncate">{fee.label}</span>
                <span className={fee.owed > 0 ? "fw-semibold text-red-600" : "text-fern-600"}>
                  {fee.owed > 0 ? tr("{{amount}} owed", { amount: money(fee.owed) }) : tr("Paid")}
                </span>
              </div>
              <span className="font-size-xs text-iron-500">
                {[fee.detail, tr("{{paid}} of {{total}} paid", { paid: money(fee.paid), total: money(fee.total) })].filter(Boolean).join(" · ")}
              </span>
            </>
          )}
        />
        {feeRows.length > 0 && (
          <Row label={tr("Owed in total")} strong>{money(fees.owed)}</Row>
        )}
      </Section>

      <Section title={tr("Personal")}>
        <div className="border rounded-3 d-flex flex-column gap-2 p-2">
          <Row label={tr("Email")}>{show(profile.email)}</Row>
          <Row label={tr("Phone")}>{show(profile.phone)}</Row>
          <Row label={tr("Gender")}><span className="text-capitalize">{show(translateServer(profile.gender))}</span></Row>
          <Row label={tr("Date of birth")}>{formatDate(profile.date_of_birth, DAY)}</Row>
          <Row label={tr("Registered")}>{formatDate(profile.registered_at, DAY)}</Row>
        </div>
      </Section>

      <Section title={tr("Guardian")}>
        {guardian ? (
          <div className="border rounded-3 d-flex flex-column gap-2 p-2">
            <Row label={tr("Name")}>{show(guardian.name)}</Row>
            <Row label={tr("Relationship")}><span className="text-capitalize">{show(translateServer(guardian.relationship))}</span></Row>
            <Row label={tr("Phone")}>{show(guardian.phone)}</Row>
            <Row label={tr("Address")}>{show(guardian.address)}</Row>
          </div>
        ) : (
          <span className="border rounded-3 p-2 text-iron-500"><T>No guardian linked to this student.</T></span>
        )}
      </Section>
    </>
  );
}

/** Approve: where the receiving branch places the student. */
function Placement({ request, dossier, options, placement, setPlacement, disabled }) {
  const specialties = options?.specialties ?? [];
  const batches = options?.batches ?? [];
  const specialty = specialties.find((item) => item.id === placement.specialty_id) ?? null;
  const years = specialty?.academic_years ?? [];
  const currentLevel = dossier?.current?.level;
  const update = (patch) => setPlacement((previous) => ({ ...previous, ...patch }));

  return (
    <FlowStep
      number={2}
      total={2}
      title={tr("Where will they study?")}
      context={request.student?.name}
      tip={currentLevel ? tr("They are at {{level}} now. You can place them at any level.", { level: currentLevel }) : null}
    >
      <div className="d-flex flex-column gap-3">
        <Field label={tr("Specialty")}>
          {specialties.length ? (
            <div className="d-flex flex-column gap-2">
              {specialties.map((item) => (
                <SpecialtyCard
                  key={item.id}
                  specialty={{ ...item, specialty_name: item.name }}
                  selected={item.id === placement.specialty_id}
                  onSelect={(id) => {
                    const picked = specialties.find((entry) => entry.id === id);
                    update({ specialty_id: id, school_academic_year_id: picked?.academic_years?.[0]?.id ?? null });
                  }}
                  aside={item.academic_years?.[0]?.name ?? tr("No academic year")}
                />
              ))}
            </div>
          ) : (
            <span className="border rounded-3 p-2 text-iron-500"><T>Your branch has no specialties yet. Create one first.</T></span>
          )}
        </Field>

        {specialty && (
          <Field label={tr("Academic year")}>
            {years.length ? (
              <ChoiceChips
                items={years.map((year) => ({ id: year.id, name: year.name, description: `${formatDate(year.start_date, DAY)} – ${formatDate(year.end_date, DAY)}` }))}
                value={placement.school_academic_year_id}
                onChange={(id) => update({ school_academic_year_id: id })}
                disabled={disabled}
              />
            ) : (
              <FlowNote>{tr("This specialty has no academic year yet. The student is billed once one is created.")}</FlowNote>
            )}
          </Field>
        )}

        <Field label={tr("Intake batch")}>
          {batches.length ? (
            <BatchTiles items={batches} value={placement.student_batch_id} onChange={(id) => update({ student_batch_id: id })} disabled={disabled} />
          ) : (
            <span className="border rounded-3 p-2 text-iron-500"><T>Your branch has no batches yet. Create one first.</T></span>
          )}
        </Field>

        <div className="d-flex gap-2">
          <div className="w-50">
            <Field label={tr("Matricule")} optional>
              <TextInput value={placement.matricule} onChange={(value) => update({ matricule: value })} onValidationChange={ignore} placeholder={tr("Their matricule here")} />
            </Field>
          </div>
          <div className="w-50">
            <Field label={tr("Transfer date")}>
              <DateInput value={placement.effective_at} onChange={(value) => update({ effective_at: value })} onValidationChange={ignore} />
            </Field>
          </div>
        </div>
      </div>
    </FlowStep>
  );
}

/**
 * A transfer request: who is moving, between which schools and why, with
 * the student's full record while it is pending. The receiving branch
 * approves (placing the student) or rejects it; the sending branch can
 * cancel it.
 */
function TransferRequestDetails({ handleClose, drawerData }) {
  const requestId = drawerData?.id;
  const { data, isLoading, error, refetch } = useGetTransferRequest(requestId);
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "");
  const [step, setStep] = useState("review");
  const [modal, setModal] = useState(null);
  const [placement, setPlacement] = useState(null);
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(tr("Failed To Approve Transfer"));
  const { mutate: approve, isPending } = useApproveTransferRequest(handleClose);

  const details = data?.data;
  const request = details?.request;
  const dossier = details?.dossier;
  const incoming = details?.direction === "incoming";
  const pending = request?.status === "pending";

  const startApproval = () => {
    clearFormError();
    setPlacement((previous) => previous ?? {
      specialty_id: null,
      school_academic_year_id: null,
      student_batch_id: details?.placement_options?.batches?.[0]?.id ?? null,
      matricule: dossier?.profile?.matricule ?? "",
      effective_at: today(),
    });
    setStep("place");
  };

  const canApprove = Boolean(placement?.specialty_id && placement?.student_batch_id && placement?.effective_at) && !isPending;
  const submit = () => {
    clearFormError();
    approve(
      {
        requestId,
        placement: {
          specialty_id: placement.specialty_id,
          student_batch_id: placement.student_batch_id,
          school_academic_year_id: placement.school_academic_year_id,
          effective_at: placement.effective_at,
          matricule: placement.matricule.trim(),
        },
      },
      { onError: handleServerError },
    );
  };

  const modalRow = useMemo(() => (request ? { ...request, onDone: handleClose } : null), [request, handleClose]);

  if (isLoading) {
    return <div className="drawer-content ps-2 pt-2"><DetailsSkeleton sections={[4, 3, 3]} /></div>;
  }
  if (error) {
    return (
      <div className="p-2">
        <QueryErrorState error={error} fallbackTitle={tr("Couldn't load the transfer request")} onRetry={refetch} />
      </div>
    );
  }

  const ModalComponent = modal;
  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pe-1 pt-2 pb-2 d-flex flex-column gap-3 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />

        {step === "place" ? (
          <Placement
            request={request}
            dossier={dossier}
            options={details?.placement_options}
            placement={placement}
            setPlacement={(update) => { clearFormError(); setPlacement(update); }}
            disabled={isPending}
          />
        ) : (
          <>
            <TransferStudentCard
              student={{ ...request.student, first_name: dossier?.profile?.first_name, last_name: dossier?.profile?.last_name }}
              meta={[request.student?.matricule, placementLabel(request.from_placement)].filter(Boolean).join(" · ")}
            >
              <div className="d-flex flex-row border-top">
                <Fact label={tr("From")} value={branchLabel(request.from_school_branch)} />
                <Fact label={tr("To")} value={branchLabel(request.to_school_branch)} />
                <div className="d-flex flex-column gap-1 p-2 flex-shrink-0">
                  <span className="font-size-xs text-iron-500"><T>Status</T></span>
                  <TransferStatusBadge status={request.status} />
                </div>
              </div>
            </TransferStudentCard>

            <Section title={tr("Request")}>
              <div className="border rounded-3 d-flex flex-column gap-2 p-2">
                <Row label={tr("Requested by")}>{show(request.requested_by)}</Row>
                <Row label={tr("Requested on")}>{formatDate(request.requested_at, DAY)}</Row>
                <Row label={tr("Reason")}>{show(request.reason)}</Row>
                {request.decided_at && (
                  <>
                    <Row label={request.status === "cancelled" ? tr("Cancelled by") : tr("Decided by")}>{show(request.decided_by)}</Row>
                    <Row label={request.status === "cancelled" ? tr("Cancelled on") : tr("Decided on")}>{formatDate(request.decided_at, DAY)}</Row>
                  </>
                )}
                {request.decision_note && (
                  <Row label={request.status === "cancelled" ? tr("Why it was cancelled") : tr("Why it was rejected")}>{request.decision_note}</Row>
                )}
                {request.to_placement && <Row label={tr("Placed in")}>{placementLabel(request.to_placement)}</Row>}
              </div>
            </Section>

            {dossier ? (
              <Dossier dossier={dossier} currency={currency} />
            ) : (
              <span className="border rounded-3 p-2 text-iron-500">
                <T>The student's record is only shared while the request is pending.</T>
              </span>
            )}
          </>
        )}
      </div>

      {step === "place" ? (
        <FlowFooter
          backLabel={tr("Review")}
          onBack={() => setStep("review")}
          primaryLabel={tr("Approve transfer")}
          onPrimary={submit}
          canContinue={canApprove}
          isPending={isPending}
        />
      ) : (
        <div className="drawer-footer font-size-sm">
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100 p-2 border-top">
            <Button variant="link" className="me-auto" onClick={() => handleClose?.()}>
              <T>Close</T>
            </Button>
            {pending && incoming && (
              <>
                <Button variant="secondary" icon={UserRoundX} onClick={() => setModal(() => RejectTransferRequest)}>
                  <T>Reject</T>
                </Button>
                <Button icon={Check} onClick={startApproval}>
                  <T>Approve</T>
                </Button>
              </>
            )}
            {pending && !incoming && (
              <Button variant="secondary" icon={Undo2} onClick={() => setModal(() => CancelTransferRequest)}>
                <T>Cancel request</T>
              </Button>
            )}
          </div>
        </div>
      )}

      <CustomModal show={Boolean(modal)} handleClose={() => setModal(null)} size={MODAL_SIZE.MD} centered>
        {ModalComponent && <ModalComponent rowData={modalRow} handleClose={() => setModal(null)} />}
      </CustomModal>
    </>
  );
}

export default TransferRequestDetails;
