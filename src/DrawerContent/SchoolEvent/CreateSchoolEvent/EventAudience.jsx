import {
  AUDIENCE_GROUPS,
  AudienceOption,
  targetSummary,
  unsetAudienceGroup,
} from "../../../components/CreationFlow/AudienceOption";
import { useSelector, useDispatch } from "react-redux";
import {
  setAudienceType,
  setTargetingContext,
  resetTargetingContext,
  setTargetIndividuals,
  setTargetSelection,
} from "../../../Slices/schoolEvent/schoolEventSlice";
import { ANNOUNCEMENT_TARGET_MAP } from "../../../utils/maps/announcement/announcementTargetMap";
import { useGetAudienceSummary } from "../../../hooks/Audience/useGetAudienceSummary";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import { EventWizardHeader } from "../../../ModalContent/Events/CreateEvent";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { EventStepFooter, EventStepIntro } from "./EventWizardSteps";
const selectEventTargeting = (state) =>
  state.schoolEvent.createEvent.audience.targeting;

export const EVENT_AUDIENCES = AUDIENCE_GROUPS;
export { targetSummary };

// Returns an error for the first selected audience that has no target configured.
export function validateEventAudience(audience) {
  const unset = unsetAudienceGroup(audience);
  if (unset === "none") {
    return {
      title: tr("Invitees Required"),
      message:
        tr("Select at least one group of invitees (or make the event school-wide) before continuing."),
    };
  }
  if (unset === "students") {
    return {
      title: tr("Student Invitees Not Configured"),
      message:
        tr("Configure which students are invited before continuing."),
    };
  }
  if (unset === "teachers") {
    return {
      title: tr("Teacher Invitees Not Configured"),
      message:
        tr("Configure which teachers are invited before continuing."),
    };
  }
  if (unset === "schoolAdmins") {
    return {
      title: tr("Administrator Invitees Not Configured"),
      message:
        tr("Select the administrators who are invited before continuing."),
    };
  }
  return null;
}

function EventAudience({
  handleClose,
  nextStep,
  previousStep,
  images,
  imageOrder,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector(
    (state) => state.schoolEvent.createEvent.audience,
  );
  const targeting = useSelector(selectEventTargeting);
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError();
  const {
    data: summary,
    isLoading: isSummaryLoading,
    error: summaryError,
  } = useGetAudienceSummary();
  const TargetComponent =
    ANNOUNCEMENT_TARGET_MAP[moduleState?.targetingContext]?.component;

  const handleNext = () => {
    clearFormError();
    const error = validateEventAudience(moduleState);
    if (error) {
      setClientError(error.title, error.message);
      return;
    }
    nextStep();
  };

  if (TargetComponent) {
    const groupTitle = EVENT_AUDIENCES.find((a) => a.key === moduleState?.targetingContext)?.title;
    return (
      <>
        <EventWizardHeader
          handleClose={handleClose}
          images={images}
          imageOrder={imageOrder}
        />
        <EventStepIntro
          title={tr("Which {{group}}?", { group: String(groupTitle ?? "").toLowerCase() })}
          description={tr("Choose exactly who in this group is invited.")}
        />
        <div className="drawer-content font-size-sm">
          <TargetComponent
            selectTargeting={selectEventTargeting}
            setTargetIndividuals={setTargetIndividuals}
            setTargetSelection={setTargetSelection}
          />
        </div>
        <EventStepFooter
          start={<Button variant="ghost" onClick={() => dispatch(resetTargetingContext())}><T>Back</T></Button>}
          end={<Button onClick={() => dispatch(resetTargetingContext())}><T>Done</T></Button>}
        />
      </>
    );
  }

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
      />
      <EventStepIntro
        title={tr("Who is invited?")}
        description={tr("Invitees see the event in their app and are notified when it is published.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div role="group" aria-label={tr("Select Event Invitees")} className="d-flex flex-column gap-2">
          {isSummaryLoading ? (
            [...Array(4)].map((_, index) => (
              <RectangleSkeleton height="3.5rem" width="100%" key={index} />
            ))
          ) : summaryError ? (
            <NotFoundError
              title={translateServer(summaryError?.response?.data?.errors?.title)}
              description={translateServer(summaryError?.response?.data?.errors?.description)}
            />
          ) : (
            EVENT_AUDIENCES.map((option) => (
              <AudienceOption
                key={option.key}
                option={option}
                count={summary?.data?.[option.key] ?? 0}
                selected={Boolean(moduleState?.types?.includes(option.key))}
                summary={targetSummary(option.key, targeting)}
                pendingText={tr("Choose who in this group is invited")}
                onToggle={() => {
                  clearFormError();
                  dispatch(setAudienceType({ audienceType: option.key }));
                }}
                onConfigure={() => dispatch(setTargetingContext({ targetContext: option.key }))}
              />
            ))
          )}
        </div>
      </div>
      <EventStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()}><T>Back</T></Button>}
        end={<Button onClick={() => handleNext()}><T>Next</T></Button>}
      />
    </>
  );
}

export default EventAudience;
