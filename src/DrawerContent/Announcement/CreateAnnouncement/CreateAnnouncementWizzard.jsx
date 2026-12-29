import { Fragment, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CREATE_ANNOUNCEMENT_STEP_FLOW } from "../../../utils/steps/announcement/createAnnouncementStepFlow";
import { useGetAnnouncementDetails } from "../../../hooks/announcement/useGetAnnouncementDetails";
import {
  resetCreateAnnouncement,
  setCreateAnnouncementFromDraft,
} from "../../../Slices/announcement/announcementSlice";
import { WizardContext } from "../../../components/CreationFlow/WizardSteps";
import { getMissingForPublish } from "../../../utils/announcement/announcementWizard";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../../components/errors/Error";
import { translateServer } from "../../../i18n/serverText";

/**
 * Create announcement drawer. Opened with a draft announcement as `drawerData`,
 * the same steps edit that draft and publish it.
 */
function CreateAnnouncementWizzard({ handleClose, drawerData }) {
  const dispatch = useDispatch();
  const draftId = drawerData?.id ?? null;
  const moduleState = useSelector((state) => state.announcement.createAnnouncement);
  const loadedDraftId = moduleState?.draftAnnouncementId ?? null;
  const [stepIndex, setStepIndex] = useState(0);
  // furthest step reached; a new announcement can jump back to any step up to it
  const [furthestStep, setFurthestStep] = useState(0);
  const { data: draft, isLoading: isDraftLoading, error: draftError } = useGetAnnouncementDetails(draftId);

  // Load the draft once per opening; later refetches must not wipe the user's edits.
  const hasLoadedDraft = useRef(false);
  useEffect(() => {
    if (draftId && draft?.data && !hasLoadedDraft.current) {
      hasLoadedDraft.current = true;
      dispatch(setCreateAnnouncementFromDraft({ announcement: draft.data }));
    }
  }, [draftId, draft, dispatch]);

  useEffect(() => {
    // A form left from an edited draft must not leak into a new announcement.
    if (!draftId && loadedDraftId) {
      dispatch(resetCreateAnnouncement());
    }
  }, []);

  const goToStep = (step) => {
    setStepIndex(step);
    setFurthestStep((prev) => Math.max(prev, step));
  };

  const missingSteps = new Set(getMissingForPublish(moduleState).map((item) => item.step));
  const wizard = {
    steps: CREATE_ANNOUNCEMENT_STEP_FLOW,
    stepIndex,
    // A draft can be finished in any order; a new announcement goes forward through Next.
    canJumpTo: (step) => Boolean(draftId) || step <= furthestStep,
    navigate: goToStep,
    // steps that still have details missing for publishing
    isIncomplete: (step) => missingSteps.has(step),
  };

  if (draftId && (isDraftLoading || draftError || loadedDraftId !== draftId)) {
    return (
      <div className="drawer-content px-2 pt-3 font-size-sm">
        {draftError ? (
          <NotFoundError
            title={translateServer(draftError?.response?.data?.errors?.title)}
            description={translateServer(draftError?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-2">
            {[...Array(6)].map((_, index) => (
              <Fragment key={index}>
                <RectangleSkeleton height="1dvh" width="25%" />
                <RectangleSkeleton height="4dvh" width="100%" />
              </Fragment>
            ))}
          </div>
        )}
      </div>
    );
  }

  const CurrentComponent = CREATE_ANNOUNCEMENT_STEP_FLOW[stepIndex].component;
  return (
    <WizardContext.Provider value={wizard}>
      <CurrentComponent
        handleClose={handleClose}
        nextStep={() => goToStep(stepIndex + 1)}
        previousStep={() => goToStep(stepIndex - 1)}
        handleNavigate={goToStep}
      />
    </WizardContext.Provider>
  );
}
export default CreateAnnouncementWizzard;
