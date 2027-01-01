import { SearchX } from "lucide-react";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { FlowFooter, FlowStep, matchesQuery } from "../../components/CreationFlow/CreationFlow";
import EmptyState from "../../components/errors/EmptyState";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import QueryErrorState from "../../components/errors/QueryErrorState";
import { TextAreaInput } from "../../components/FormComponents/InputComponents";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { DestinationCard, TransferStudentCard } from "../../components/Student/TransferParts";
import Button from "../../components/Buttons/Button";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetStudents } from "../../hooks/student/useGetStudent";
import { useCreateTransferRequest } from "../../hooks/studentTransfer/useCreateTransferRequest";
import { useGetTransferDestinations } from "../../hooks/studentTransfer/useGetTransferDestinations";
import { useGetTransferEligibility } from "../../hooks/studentTransfer/useGetTransferEligibility";
import { Outcomes } from "../../ModalContent/Student/StudentActionDialog";
import { formatMoney } from "../../utils/finance/additionalFeePayment";
import { Field } from "../Student/CreateStudent";
import T, { tr } from "../../i18n/T";

const ignore = () => {};

const NEXT_STEPS = [
  { tone: "info", get text() { return tr("The receiving school branch reviews the student's full record: profile, enrolment history, results and fees."); } },
  { tone: "keep", get text() { return tr("If they approve, the student's enrolment here ends as Transferred. Their results, fees and payments stay with your branch."); } },
  { tone: "info", get text() { return tr("You can cancel the request while it is pending."); } },
];

/** Step 1, when opened from the Transfers page: which student is moving. */
function StudentStep({ onPick }) {
  const { data, isLoading, error, refetch } = useGetStudents();
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 200);
  const students = useMemo(
    () => (data?.data ?? []).filter((student) => matchesQuery([student.name, student.matricule, student.specialty_name], debounced)).slice(0, 50),
    [data, debounced],
  );

  if (isLoading) return <RectangleSkeleton width="100%" height="12rem" />;
  if (error) return <QueryErrorState error={error} fallbackTitle={tr("Couldn't load the students")} onRetry={refetch} />;

  return (
    <div className="d-flex flex-column gap-2">
      <SearchInput placeholder={tr("Search by name, matricule or specialty...")} value={query} onChange={setQuery} enableShortcut={false} autoFocus />
      {students.length ? (
        students.map((student) => (
          <button
            key={student.id}
            type="button"
            className="rounded-3 border-0 p-0 text-start w-100 transparent-bg"
            onClick={() => onPick(student)}
          >
            <TransferStudentCard student={student} />
          </button>
        ))
      ) : (
        <EmptyState
          mascot="notFound"
          title={tr("No matching students")}
          description={tr("Only students currently enrolled in your branch can be transferred.")}
          height="30dvh"
          mascotHeight="6rem"
          actions={query ? <Button variant="secondary" icon={SearchX} onClick={() => setQuery("")}><T>Clear search</T></Button> : null}
        />
      )}
    </div>
  );
}

/**
 * Ask another school branch, of this school or another one, to take a
 * student in. Opened from a student's row (drawerData is the student) or
 * from the Transfers page, where the student is picked first.
 */
function RequestTransfer({ handleClose, drawerData }) {
  const preset = drawerData?.id ? drawerData : null;
  const [student, setStudent] = useState(preset);
  const [destinationId, setDestinationId] = useState(null);
  const [reason, setReason] = useState("");
  const [query, setQuery] = useState("");
  const debounced = useDebounce(query, 300);
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "");
  const { formError, errorBannerRef, handleServerError, clearFormError } = useFormError(tr("Failed To Request Transfer"));

  const eligibility = useGetTransferEligibility(student?.id);
  const destinations = useGetTransferDestinations(debounced.trim());
  const { mutate, isPending } = useCreateTransferRequest(handleClose);

  const facts = eligibility.data?.data;
  const owed = Number(facts?.tuition_owed ?? 0);
  const blocksOtherSchools = Boolean(facts?.blocks_other_schools);
  const pending = Boolean(facts?.pending_request_id);
  const list = destinations.data?.data ?? [];
  const destination = list.find((item) => item.id === destinationId) ?? null;
  const total = preset ? 1 : 2;
  const canSend = Boolean(student && destination && reason.trim()) && !pending && !isPending && !(blocksOtherSchools && !destination?.same_school);

  const send = () => {
    clearFormError();
    mutate(
      { student_id: student.id, to_school_branch_id: destination.id, reason: reason.trim() },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pe-1 pt-2 pb-2 d-flex flex-column gap-3 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />

        {!student ? (
          <FlowStep number={1} total={total} title={tr("Which student is transferring?")}>
            <StudentStep onPick={(picked) => { clearFormError(); setStudent(picked); }} />
          </FlowStep>
        ) : (
          <FlowStep
            number={total}
            total={total}
            title={tr("Where are they transferring to?")}
            tip={tr("Search any school on Smart School Suite, or another branch of your school.")}
          >
            <div className="d-flex flex-column gap-3">
              <TransferStudentCard student={student}>
                {eligibility.isLoading ? (
                  <div className="border-top p-2"><RectangleSkeleton width="60%" height="0.8rem" /></div>
                ) : pending ? (
                  <span className="border-top p-2 text-red-600">
                    <T>This student already has a pending transfer request. Cancel it on the Transfers page before sending another one.</T>
                  </span>
                ) : owed > 0 ? (
                  <span className="border-top p-2 text-iron-600">
                    {blocksOtherSchools
                      ? tr("Owes {{amount}} in tuition here. Transfers to other schools are blocked until it is paid; branches of your school can still be chosen.", { amount: formatMoney(owed, currency) })
                      : tr("Owes {{amount}} in tuition here. The debt stays recorded with your branch.", { amount: formatMoney(owed, currency) })}
                  </span>
                ) : null}
              </TransferStudentCard>

              <Field label={tr("Destination")}>
                <div className="d-flex flex-column gap-2">
                  <SearchInput placeholder={tr("Search school or branch name...")} value={query} onChange={setQuery} enableShortcut={false} />
                  {destinations.isLoading ? (
                    <RectangleSkeleton width="100%" height="6rem" />
                  ) : destinations.error ? (
                    <QueryErrorState error={destinations.error} fallbackTitle={tr("Couldn't load the schools")} onRetry={destinations.refetch} />
                  ) : list.length ? (
                    <div className="d-flex flex-column gap-2">
                      {list.map((item) => {
                        const blocked = blocksOtherSchools && !item.same_school;
                        return (
                          <DestinationCard
                            key={item.id}
                            destination={item}
                            selected={item.id === destinationId}
                            disabled={blocked || pending || isPending}
                            note={blocked ? tr("Blocked while tuition is owed") : null}
                            onSelect={(id) => { clearFormError(); setDestinationId(id); }}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <EmptyState
                      mascot="notFound"
                      title={tr("No matching schools")}
                      description={query ? tr("Nothing matches \"{{query}}\".", { query: debounced }) : tr("There are no other school branches yet.")}
                      height="20dvh"
                      mascotHeight="5rem"
                    />
                  )}
                </div>
              </Field>

              <Field label={tr("Reason")}>
                <TextAreaInput
                  value={reason}
                  onChange={(value) => { clearFormError(); setReason(value); }}
                  onValidationChange={ignore}
                  rows={3}
                  placeholder={tr("E.g. the family is moving to Douala")}
                />
              </Field>

              <Outcomes title={tr("What happens next")} items={NEXT_STEPS} />
            </div>
          </FlowStep>
        )}
      </div>

      <FlowFooter
        backLabel={student && !preset ? tr("Student") : tr("Close")}
        onBack={() => (student && !preset ? setStudent(null) : handleClose?.())}
        primaryLabel={tr("Send request")}
        onPrimary={send}
        canContinue={canSend}
        isPending={isPending}
      />
    </>
  );
}

export default RequestTransfer;
