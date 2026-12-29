import { useDispatch, useSelector } from "react-redux";
import {
  setAudienceType,
  setTargetingContext,
  resetTargetingContext,
} from "../../../Slices/announcement/announcementSlice";
import { ANNOUNCEMENT_TARGET_MAP } from "../../../utils/maps/announcement/announcementTargetMap";
import { useGetAudienceSummary } from "../../../hooks/Audience/useGetAudienceSummary";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import {
  AUDIENCE_GROUPS,
  AudienceOption,
  targetSummary,
} from "../../../components/CreationFlow/AudienceOption";
import { WizardStepFooter, WizardStepIntro } from "../../../components/CreationFlow/WizardSteps";
import { validateAnnouncementAudience } from "../../../utils/announcement/announcementWizard";
import { AnnouncementWizardHeader } from "./AnnouncementWizardHeader";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

/** Who receives the announcement: whole school, or groups narrowed down to the right people. */
function AnnouncementAudience({ handleClose, nextStep, previousStep }) {
  const dispatch = useDispatch();
  const audience = useSelector((state) => state.announcement.createAnnouncement.audience);
  const { formError, errorBannerRef, setClientError, clearFormError } = useFormError();
  const { data: summary, isLoading: isSummaryLoading, error: summaryError } = useGetAudienceSummary();
  const TargetComponent = ANNOUNCEMENT_TARGET_MAP[audience?.targetingContext]?.component;

  const handleNext = () => {
    clearFormError();
    const error = validateAnnouncementAudience(audience);
    if (error) {
      setClientError(error.title, error.message);
      return;
    }
    nextStep();
  };

  if (TargetComponent) {
    const groupTitle = AUDIENCE_GROUPS.find((group) => group.key === audience?.targetingContext)?.title;
    return (
      <>
        <AnnouncementWizardHeader handleClose={handleClose} />
        <WizardStepIntro
          title={tr("Which {{group}}?", { group: String(groupTitle ?? "").toLowerCase() })}
          description={tr("Choose exactly who in this group receives the announcement.")}
        />
        <div className="drawer-content font-size-sm">
          <TargetComponent />
        </div>
        <WizardStepFooter
          start={<Button variant="ghost" onClick={() => dispatch(resetTargetingContext())}><T>Back</T></Button>}
          end={<Button onClick={() => dispatch(resetTargetingContext())}><T>Done</T></Button>}
        />
      </>
    );
  }

  return (
    <>
      <AnnouncementWizardHeader handleClose={handleClose} />
      <WizardStepIntro
        title={tr("Who is it for?")}
        description={tr("They see it in their app and are notified when it is published.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-2" />
        <div role="group" aria-label={tr("Announcement audience")} className="d-flex flex-column gap-2">
          {isSummaryLoading ? (
            [...Array(4)].map((_, index) => <RectangleSkeleton height="3.5rem" width="100%" key={index} />)
          ) : summaryError ? (
            <NotFoundError
              title={translateServer(summaryError?.response?.data?.errors?.title)}
              description={translateServer(summaryError?.response?.data?.errors?.description)}
            />
          ) : (
            AUDIENCE_GROUPS.map((option) => (
              <AudienceOption
                key={option.key}
                option={option}
                count={summary?.data?.[option.key] ?? 0}
                selected={Boolean(audience?.types?.includes(option.key))}
                summary={targetSummary(option.key, audience?.targeting)}
                pendingText={tr("Choose who in this group receives it")}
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
      <WizardStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()}><T>Back</T></Button>}
        end={<Button onClick={() => handleNext()}><T>Next</T></Button>}
      />
    </>
  );
}

export default AnnouncementAudience;
