import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { TriangleAlert } from "lucide-react";
import ImportSteps from "../../components/Import/ImportSteps";
import CustomModal from "../../components/Modals/Modal";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";
import {
  resetCopyScaleState,
  resetScaleState,
} from "../../Slices/academics/gradeScaleSlice";
import { MODAL_SIZE } from "@/constants/ui";
import { tr } from "../../i18n/T";

/**
 * Runs a grade scale step flow (create, update or copy) in a drawer.
 *
 * - The slice is reset when the wizard opens and when it closes, so a
 *   drawer never starts with another category's draft.
 * - A step whose inputs are missing (e.g. after a reset) is never rendered:
 *   the wizard falls back to the last step that can show.
 * - Closing with unsaved changes asks before throwing them away.
 *
 * Each flow entry: { step, label, component, ready?(state) }.
 */
function GradeScaleWizard({ flow, mode, ariaLabel, handleClose, drawerData }) {
  const dispatch = useDispatch();
  const scaleState = useSelector((state) => state.gradeScale.gradeScale);
  const [stepIndex, setStepIndex] = useState(0);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const isCopy = mode === "copy";

  useEffect(() => {
    const reset = () =>
      dispatch(isCopy ? resetCopyScaleState() : resetScaleState());
    reset();
    return reset;
  }, [dispatch, isCopy]);

  const blocked = flow.findIndex(
    (step) => step.ready && !step.ready(scaleState),
  );
  const safeIndex =
    blocked === -1 ? stepIndex : Math.min(stepIndex, Math.max(blocked - 1, 0));
  const CurrentComponent = flow[safeIndex].component;

  const goTo = (index) =>
    setStepIndex(Math.min(Math.max(index, 0), flow.length - 1));

  const requestClose = () => {
    if (!isCopy && scaleState?.isDirty) {
      setConfirmDiscard(true);
      return;
    }
    handleClose();
  };

  const stepBar = (
    <ImportSteps
      ariaLabel={ariaLabel}
      steps={flow.map((step) => ({ step: step.step, label: tr(step.label) }))}
      stepIndex={safeIndex}
      canJumpTo={(index) => index < safeIndex}
      navigate={goTo}
    />
  );

  return (
    <>
      <CurrentComponent
        mode={mode}
        stepBar={stepBar}
        handleClose={handleClose}
        requestClose={requestClose}
        currentStep={safeIndex + 1}
        fullStep={flow.length}
        nextStep={() => goTo(safeIndex + 1)}
        previousStep={() => goTo(safeIndex - 1)}
        goToStep={goTo}
        drawerData={drawerData}
      />
      <CustomModal
        show={confirmDiscard}
        handleClose={() => setConfirmDiscard(false)}
        size={MODAL_SIZE.MD}
        centered
      >
        <ConfirmDialog
          icon={TriangleAlert}
          tone="danger"
          title={tr("Discard changes?")}
          description={tr(
            "Your grade scale changes have not been saved. If you close now, they will be lost.",
          )}
          cancelLabel={tr("Keep editing")}
          confirmLabel={tr("Discard")}
          onCancel={() => setConfirmDiscard(false)}
          onConfirm={() => {
            setConfirmDiscard(false);
            handleClose();
          }}
        />
      </CustomModal>
    </>
  );
}

export default GradeScaleWizard;
