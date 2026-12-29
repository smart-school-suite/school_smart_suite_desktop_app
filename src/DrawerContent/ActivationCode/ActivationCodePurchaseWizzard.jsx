import { useEffect, useMemo, useState } from "react";
import { useDispatch } from "react-redux";
import { WizardContext, WizardStepBar } from "../../components/CreationFlow/WizardSteps";
import { resetPurchaseCodeState } from "../../Slices/activationCode/activationCodeSlice";
import { PURCHASE_ACTIVATION_CODE_STEP_FLOW } from "../../utils/steps/activationCode/activationCodePurchaseStepFlow";
import { tr } from "../../i18n/T";

/** Buying activation codes: how many of each, then how to pay. */
function ActivationCodePurchaseWizzard({ handleClose, drawerData }) {
  const dispatch = useDispatch();
  const [stepIndex, setStepIndex] = useState(0);
  const [furthestStep, setFurthestStep] = useState(0);
  const currentStep = PURCHASE_ACTIVATION_CODE_STEP_FLOW[stepIndex];
  const CurrentComponent = currentStep.component;

  // Each purchase starts from zero: forget the last one when the drawer closes.
  useEffect(() => () => dispatch(resetPurchaseCodeState()), [dispatch]);

  const navigate = (step) => {
    setStepIndex(step);
    setFurthestStep((furthest) => Math.max(furthest, step));
  };

  const wizard = useMemo(
    () => ({
      steps: PURCHASE_ACTIVATION_CODE_STEP_FLOW,
      stepIndex,
      // Payment needs the codes chosen first, so it is reached through "Continue to payment".
      canJumpTo: (step) => step <= furthestStep && step < stepIndex,
      navigate,
    }),
    [stepIndex, furthestStep],
  );

  return (
    <WizardContext.Provider value={wizard}>
      <WizardStepBar ariaLabel={tr("Purchase steps")} />
      <CurrentComponent
        handleClose={handleClose}
        nextStep={() => navigate(stepIndex + 1)}
        previousStep={() => navigate(stepIndex - 1)}
        drawerData={drawerData}
      />
    </WizardContext.Provider>
  );
}
export default ActivationCodePurchaseWizzard;
