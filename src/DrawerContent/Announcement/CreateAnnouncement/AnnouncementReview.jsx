import { Megaphone } from "lucide-react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dateTimeValidationSchema } from "../../../utils/validation";
import { DateTimeInput } from "../../../components/FormComponents/InputComponents";
import { useCreateAnnouncement } from "../../../hooks/announcement/useCreateAnnouncement";
import { useUpdateAnnouncementDraft } from "../../../hooks/announcement/useUpdateAnnouncementDraft";
import {
  setPublicationType,
  setPublicationValue,
} from "../../../Slices/announcement/announcementSlice";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import RichTextContent from "../../../components/TextComponents/RichTextContent";
import { Card, EmptyLine, HeaderCard, Section, hasText } from "../../../components/Details/DrawerParts";
import { Row } from "../../Finance/FeeTransactionDetails";
import { AUDIENCE_GROUPS, targetSummary } from "../../../components/CreationFlow/AudienceOption";
import { EditLink, PublicationChoice, PublishChecklist } from "../../../components/CreationFlow/ReviewParts";
import { WizardStepFooter, WizardStepIntro } from "../../../components/CreationFlow/WizardSteps";
import {
  AUDIENCE_STEP,
  MESSAGE_STEP,
  buildAnnouncementPayload,
  getMissingForPublish,
} from "../../../utils/announcement/announcementWizard";
import { LabelChip } from "../AnnouncementDetails";
import { AnnouncementWizardHeader } from "./AnnouncementWizardHeader";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";

const PUBLICATION_OPTIONS = [
  {
    type: "published",
    get title() { return tr("Publish now"); },
    get description() { return tr("Its audience sees it as soon as it is created."); },
  },
  {
    type: "scheduled",
    get title() { return tr("Schedule"); },
    get description() { return tr("Choose when it goes out, up to 30 days ahead."); },
  },
];

function AnnouncementReview({ handleClose, previousStep, handleNavigate }) {
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.announcement.createAnnouncement);
  const isDraftEdit = Boolean(moduleState?.draftAnnouncementId);
  const { mutate: create, isPending: isCreating } = useCreateAnnouncement(handleClose);
  const { mutate: publishDraft, isPending: isPublishing } = useUpdateAnnouncementDraft(
    moduleState?.draftAnnouncementId,
    handleClose,
  );
  const isPending = isCreating || isPublishing;
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } = useFormError(
    isDraftEdit ? tr("Failed To Publish Announcement") : tr("Failed To Create Announcement"),
  );
  const publishedAtRef = useRef();
  const content = moduleState?.content;
  const publication = moduleState?.publication;
  const missing = getMissingForPublish(moduleState);
  const canPublish = missing.length === 0;

  const handleSubmit = async () => {
    clearFormError();
    if (!canPublish) {
      setClientError(
        tr("Announcement Not Ready To Publish"),
        missing.map((item) => tr("{{label}} is missing", { label: item.label })),
      );
      return;
    }
    if (!publication?.type) {
      setClientError(tr("Publication Required"), tr("Choose whether to publish the announcement now or schedule it."));
      return;
    }
    if (publication.type === "scheduled" && !(await publishedAtRef.current?.triggerValidation())) {
      setClientError(tr("Publication Date Required"), tr("Enter a valid date and time to publish the announcement."));
      return;
    }
    const payload = buildAnnouncementPayload(moduleState, { status: publication.type });
    (isDraftEdit ? publishDraft : create)(payload, { onError: handleServerError });
  };

  const types = moduleState?.audience?.types ?? [];
  const tags = content?.tags?.value ?? [];

  return (
    <>
      <AnnouncementWizardHeader handleClose={handleClose} disabled={isPending} />
      <WizardStepIntro
        title={tr("Review and publish")}
        description={
          canPublish
            ? tr("Everything is ready. Check it reads well, then choose when it goes out.")
            : tr("A few details are missing. Finish them to publish, or save a draft.")
        }
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-2" />
        <div className="d-flex flex-column gap-3">
          <PublishChecklist
            missing={missing}
            onFix={handleNavigate}
            hint={tr("You can save it as a draft from the header and finish it later.")}
          />

          <HeaderCard
            icon={Megaphone}
            title={content?.title?.value || tr("Untitled announcement")}
            subtitle={content?.category?.value?.name ?? tr("No category yet")}
            badge={<LabelChip label={content?.label?.value} />}
          />

          <Section
            title={tr("Message")}
            aside={<EditLink onClick={() => handleNavigate(MESSAGE_STEP)} disabled={isPending} />}
          >
            {hasText(content?.content?.value) ? (
              <Card padded>
                <RichTextContent content={content.content.value} />
                {tags.length > 0 && (
                  <div className="d-flex flex-row flex-wrap align-items-center gap-1">
                    {tags.map((tag) => (
                      <span key={tag?.id} className="primary-background-100 color-primary rounded-pill px-2 font-size-xs">
                        {tag?.name}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            ) : (
              <EmptyLine><T>No message yet.</T></EmptyLine>
            )}
          </Section>

          <Section
            title={tr("Audience")}
            aside={<EditLink onClick={() => handleNavigate(AUDIENCE_STEP)} disabled={isPending} />}
          >
            {types.length ? (
              <Card padded>
                {AUDIENCE_GROUPS.filter((group) => types.includes(group.key)).map((group) => (
                  <Row key={group.key} label={group.title}>
                    {group.key === "school_wide"
                      ? tr("Everyone")
                      : targetSummary(group.key, moduleState?.audience?.targeting) ?? (
                          <span className="text-iron-400"><T>Not chosen yet</T></span>
                        )}
                  </Row>
                ))}
              </Card>
            ) : (
              <EmptyLine><T>No audience yet.</T></EmptyLine>
            )}
          </Section>

          <Section title={tr("Publishing")}>
            <PublicationChoice
              options={PUBLICATION_OPTIONS}
              value={publication?.type}
              onChange={(type) => dispatch(setPublicationType({ type }))}
              disabled={isPending}
              ariaLabel={tr("Publishing")}
            />
            {publication?.type === "scheduled" && (
              <div className="d-flex flex-column gap-1">
                <label className="font-size-sm"><T>Publish on</T></label>
                <DateTimeInput
                  onChange={(value) => dispatch(setPublicationValue({ field: "value", value }))}
                  onValidationChange={(value) => dispatch(setPublicationValue({ field: "isValid", value }))}
                  value={publication?.schedule?.value}
                  validationSchema={dateTimeValidationSchema({
                    required: true,
                    futureOrToday: true,
                    messages: {
                      required: tr("Published Date and Time Required For Scheduled Announcements"),
                    },
                  })}
                  ref={publishedAtRef}
                />
              </div>
            )}
          </Section>
        </div>
      </div>
      <WizardStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()} disabled={isPending}><T>Back</T></Button>}
        end={
          <Button
            onClick={() => handleSubmit()}
            disabled={!canPublish}
            title={canPublish ? undefined : tr("Finish the missing details to publish")}
            loading={isPending}
          >
            {publication?.type === "scheduled" ? tr("Schedule announcement") : tr("Publish announcement")}
          </Button>
        }
      />
    </>
  );
}
export default AnnouncementReview;
