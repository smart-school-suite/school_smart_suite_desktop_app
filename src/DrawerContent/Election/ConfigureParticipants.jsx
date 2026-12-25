import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import ParticipantAudiencePicker from "../../components/Election/ParticipantAudiencePicker";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import WizardStepBar from "../../components/Wizard/WizardStepBar";
import { useConfigureElectionParticipants } from "../../hooks/election/useConfigureElectionParticipants";
import { useFormError } from "../../hooks/form/useFormError";
import { loadParticipants, resetParticipants } from "../../Slices/election/electionSlice";
import { participantsToPayload, validateAudience } from "../../utils/election/participantAudience";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
const GROUPS = [
  { step: "voters", get label() { return tr("Voters"); } },
  { step: "candidates", get label() { return tr("Candidates"); } },
];

/**
 * Edit who can vote and who can apply for an existing election.
 * drawerData: { election } — its saved `participants` configuration is loaded.
 */
function ConfigureParticipants({ handleClose, drawerData }) {
  const election = drawerData?.election;
  const dispatch = useDispatch();
  const participants = useSelector((state) => state.election?.participants);
  const [index, setIndex] = useState(0);
  const { mutate: save, isPending } = useConfigureElectionParticipants(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Save Participants"));

  useEffect(() => {
    dispatch(loadParticipants({ configuration: election?.participants }));
    return () => dispatch(resetParticipants());
  }, [dispatch, election?.id]);

  const group = GROUPS[index].step;
  const inTargeting = Boolean(participants?.[group]?.targetingContext);

  const handleSave = () => {
    clearFormError();
    for (const [position, item] of GROUPS.entries()) {
      const problem = validateAudience(participants?.[item.step], item.step);
      if (problem) {
        setIndex(position);
        setClientError(problem.title, problem.message);
        return;
      }
    }
    save({ electionId: election.id, data: participantsToPayload(participants) }, { onError: handleServerError });
  };

  return (
    <>
      <WizardStepBar
        steps={GROUPS}
        stepIndex={index}
        canJumpTo={() => !inTargeting}
        navigate={(next) => {
          clearFormError();
          setIndex(next);
        }}
        ariaLabel={tr("Participant groups")}
        layoutId="participants-active-group"
      />
      <div className="d-flex flex-column px-2 pt-2 font-size-sm flex-shrink-0">
        <span className="fw-medium">{group === "voters" ? tr("Who can vote") : tr("Who can apply for candidacy")}</span>
        <span className="text-iron-400 font-size-xs">
          <T>Saving re-evaluates eligibility for everyone currently in your school.</T>
        </span>
      </div>
      <div className="drawer-content px-2 pt-3 pb-4">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-3" />
        <ParticipantAudiencePicker key={group} group={group} />
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}>
              <T>Cancel</T>
            </Button>
            <div className="d-flex flex-row gap-2">
              {index === 0 && (
                <Button variant="secondary" onClick={() => setIndex(1)} disabled={inTargeting}>
                  <T>Next: Candidates</T>
                </Button>
              )}
              <Button onClick={handleSave} disabled={inTargeting} loading={isPending}><T>Save Participants</T></Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ConfigureParticipants;
