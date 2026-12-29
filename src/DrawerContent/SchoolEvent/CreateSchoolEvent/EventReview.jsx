import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronRight, CircleAlert } from "lucide-react";
import { useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { dateTimeValidationSchema } from "../../../utils/validation";
import { DateTimeInput } from "../../../components/FormComponents/InputComponents";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import { useCreateSchoolEvent } from "../../../hooks/schoolEvent/useCreateSchoolEvent";
import { useUpdateDraftSchoolEvent } from "../../../hooks/schoolEvent/useUpdateDraftSchoolEvent";
import {
  buildSchoolEventPayload,
  EventWizardHeader,
} from "../../../ModalContent/Events/CreateEvent";
import {
  setPublicationType,
  setPublicationValue,
} from "../../../Slices/schoolEvent/schoolEventSlice";
import { eventImageUrl } from "./EventContent";
import ImageCarousel from "../../../components/image/ImageCarousel";
import { orderImageItems } from "../../../components/FormComponents/MultiImageUploader";
import { EVENT_AUDIENCES, targetSummary, validateEventAudience } from "./EventAudience";
import { EventStepFooter, EventStepIntro } from "./EventWizardSteps";
import RichTextContent from "../../../components/TextComponents/RichTextContent";
import { Card, EmptyLine, HeaderCard, Section, hasText } from "../../../components/Details/DrawerParts";
import { Row } from "../../Finance/FeeTransactionDetails";
import { eventDuration, showEventRange } from "../../../utils/schoolEvent/eventTime";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
// What an event still needs before it can be published, with the step to fix it.
const CONTENT_STEP = 0;
const INVITEES_STEP = 2;
export function getMissingForPublish(moduleState) {
  const content = moduleState?.content ?? {};
  const blank = (field) => String(content?.[field]?.value ?? "").trim() === "";
  const missing = [];
  if (!content?.category?.value?.id) missing.push({ label: tr("Category"), step: CONTENT_STEP });
  if (blank("title")) missing.push({ label: tr("Title"), step: CONTENT_STEP });
  if (blank("description")) missing.push({ label: tr("Description"), step: CONTENT_STEP });
  if (blank("start_date") || blank("end_date"))
    missing.push({ label: tr("Start and end date"), step: CONTENT_STEP });
  if (blank("location")) missing.push({ label: tr("Location"), step: CONTENT_STEP });
  if (blank("organizer")) missing.push({ label: tr("Organizer"), step: CONTENT_STEP });
  if (validateEventAudience(moduleState?.audience))
    missing.push({ label: tr("Invitees"), step: INVITEES_STEP });
  return missing;
}

function NotSet({ label }) {
  return <span className="text-iron-400">{label ?? tr("Not set yet")}</span>;
}

// What still stops publishing, each a shortcut to the step that fixes it.
function PublishChecklist({ missing, onFix }) {
  return (
    <AnimatePresence initial={false}>
      {missing.length > 0 && (
        <motion.div
          key="checklist"
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="overflow-hidden"
        >
          <div className="rounded-3 p-2 d-flex flex-column gap-2 bg-warning-subtle text-warning-emphasis">
            <div className="d-flex flex-row align-items-center gap-2">
              <CircleAlert size={15} strokeWidth={1.75} />
              <span className="fw-medium">
                {missing.length === 1
                  ? tr("Finish this detail to publish")
                  : tr("Finish these {{missingCount}} details to publish", { missingCount: missing.length })}
              </span>
            </div>
            <div className="d-flex flex-row flex-wrap gap-1">
              {missing.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => onFix(item.step)}
                  className="border rounded-pill bg-body d-flex flex-row align-items-center gap-1 px-2 py-1 font-size-xs"
                  style={{ cursor: "pointer", color: "var(--text-primary, inherit)" }}
                >
                  {item.label}
                  <ChevronRight size={12} />
                </button>
              ))}
            </div>
            <span className="font-size-xs">
              <T>You can save it as a draft from the header and finish it later.</T>
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const EditLink = ({ onClick, disabled }) => (
  <Button variant="link" onClick={onClick} disabled={disabled}>
    <T>Edit</T>
  </Button>
);

const PUBLICATION_OPTIONS = [
  {
    type: "active",
    get title() { return tr("Publish now"); },
    get description() { return tr("Invitees see it as soon as it is created."); },
  },
  {
    type: "scheduled",
    get title() { return tr("Schedule"); },
    get description() { return tr("Choose when invitees first see it."); },
  },
];

function EventReview({
  handleClose,
  previousStep,
  handleNavigate,
  images,
  imageOrder,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.schoolEvent.createEvent);
  const isDraftEdit = Boolean(moduleState?.draftEventId);
  const { mutate: createSchoolEvent, isPending: isCreating } =
    useCreateSchoolEvent(handleClose);
  const { mutate: updateDraftSchoolEvent, isPending: isUpdating } =
    useUpdateDraftSchoolEvent(handleClose);
  const isPending = isCreating || isUpdating;
  const {
    formError,
    errorBannerRef,
    setClientError,
    handleServerError,
    clearFormError,
  } = useFormError(
    isDraftEdit ? tr("Failed To Publish School Event") : tr("Failed To Create School Event"),
  );
  const publishedAtRef = useRef();
  const content = moduleState?.content;
  const publication = moduleState?.publication;
  const orderedImages = orderImageItems({
    order: imageOrder,
    existingImages: moduleState?.existingImages,
    removeImageIds: moduleState?.removeImageIds,
    images,
  }).filter((item) => !item.isRemoved);

  const missing = getMissingForPublish(moduleState);
  const canPublish = missing.length === 0;

  const handleSubmit = async () => {
    clearFormError();
    if (!canPublish) {
      setClientError(
        tr("Event Not Ready To Publish"),
        missing.map((item) => tr("{{label}} is missing", { label: item.label })),
      );
      return;
    }
    if (!publication?.type) {
      setClientError(
        tr("Publication Required"),
        tr("Choose whether to publish the event now or schedule it for later."),
      );
      return;
    }
    if (publication.type === "scheduled") {
      const isValid = await publishedAtRef.current?.triggerValidation();
      if (!isValid) {
        setClientError(
          tr("Publication Date Required"),
          tr("Enter a valid publication date and time for the scheduled event."),
        );
        return;
      }
      if (
        content?.start_date?.value &&
        publication?.schedule?.value > content.start_date.value
      ) {
        setClientError(
          tr("Invalid Publication Date"),
          tr("A scheduled event must be published on or before its start date."),
        );
        return;
      }
    }

    const payload = buildSchoolEventPayload(moduleState, {
      status: publication.type,
      images,
      imageOrder,
    });
    if (isDraftEdit) {
      updateDraftSchoolEvent(payload, { onError: handleServerError });
      return;
    }
    createSchoolEvent(payload, { onError: handleServerError });
  };

  const types = moduleState?.audience?.types ?? [];
  const range = showEventRange(content?.start_date?.value, content?.end_date?.value);
  const lasts = eventDuration(content?.start_date?.value, content?.end_date?.value);
  const tags = content?.tags?.value ?? [];

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
        disabled={isPending}
      />
      <EventStepIntro
        title={tr("Review and publish")}
        description={
          canPublish
            ? tr("Everything is ready. Check the details, then choose when it goes out.")
            : tr("A few details are missing. Finish them to publish, or save a draft.")
        }
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <PublishChecklist missing={missing} onFix={handleNavigate} />

          <HeaderCard
            icon={CalendarDays}
            title={content?.title?.value || tr("Untitled event")}
            subtitle={content?.category?.value?.name ?? tr("No category yet")}
          />

          <Section title={tr("When and where")} aside={<EditLink onClick={() => handleNavigate(0)} disabled={isPending} />}>
            <Card padded>
              <Row label={tr("When")}>{range ?? <NotSet />}</Row>
              {lasts && <Row label={tr("Lasts")}>{lasts}</Row>}
              <Row label={tr("Location")}>{content?.location?.value || <NotSet />}</Row>
              <Row label={tr("Organizer")}>{content?.organizer?.value || <NotSet />}</Row>
            </Card>
          </Section>

          <Section title={tr("About")} aside={<EditLink onClick={() => handleNavigate(0)} disabled={isPending} />}>
            {hasText(content?.description?.value) || tags.length ? (
              <Card padded>
                {hasText(content?.description?.value) && <RichTextContent content={content.description.value} />}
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
              <EmptyLine><T>No description yet.</T></EmptyLine>
            )}
          </Section>

          <Section
            title={tr("Images")}
            aside={<EditLink onClick={() => handleNavigate(1)} disabled={isPending} />}
          >
            {orderedImages.length ? (
              <ImageCarousel
                slides={orderedImages.map((item) =>
                  item.kind === "saved"
                    ? { key: item.key, src: eventImageUrl(item.image.object_key), alt: tr("Event image") }
                    : { key: item.key, file: item.file, alt: item.file.name },
                )}
                height="13rem"
              />
            ) : (
              <EmptyLine><T>No images. They are optional.</T></EmptyLine>
            )}
          </Section>

          <Section title={tr("Invitees")} aside={<EditLink onClick={() => handleNavigate(2)} disabled={isPending} />}>
            {types.length ? (
              <Card padded>
                {EVENT_AUDIENCES.filter((option) => types.includes(option.key)).map((option) => (
                  <Row key={option.key} label={option.title}>
                    {option.key === "school_wide"
                      ? tr("Everyone")
                      : targetSummary(option.key, moduleState?.audience?.targeting) ?? <NotSet label={tr("Not set up yet")} />}
                  </Row>
                ))}
              </Card>
            ) : (
              <EmptyLine><T>No invitees yet.</T></EmptyLine>
            )}
          </Section>

          <Section title={tr("Publishing")}>
            <div role="radiogroup" aria-label={tr("Publishing")} className="d-flex flex-row gap-2">
              {PUBLICATION_OPTIONS.map((option) => {
                const isSelected = publication?.type === option.type;
                return (
                  <button
                    key={option.type}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => dispatch(setPublicationType({ type: option.type }))}
                    disabled={isPending}
                    className={`w-50 rounded-3 p-2 d-flex flex-row align-items-start gap-2 text-start ${
                      isSelected ? "bg-primary-50" : "border bg-transparent"
                    }`}
                    style={{
                      cursor: "pointer",
                      color: "inherit",
                      border: isSelected ? "1px solid var(--primary-color-500)" : undefined,
                      transition: "background-color 140ms ease, border-color 140ms ease",
                    }}
                  >
                    <span
                      className={`d-grid rounded-circle flex-shrink-0 mt-1 ${isSelected ? "" : "border"}`}
                      style={{
                        width: "0.9rem",
                        height: "0.9rem",
                        placeItems: "center",
                        border: isSelected ? "1px solid var(--primary-color-500)" : undefined,
                      }}
                      aria-hidden="true"
                    >
                      {isSelected && <span className="rounded-circle bg-primary-500" style={{ width: "0.45rem", height: "0.45rem" }} />}
                    </span>
                    <span className="d-flex flex-column">
                      <span className="fw-semibold">{option.title}</span>
                      <span className="font-size-xs text-iron-500">{option.description}</span>
                    </span>
                  </button>
                );
              })}
            </div>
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
                      required: tr("Published Date and Time Required For Scheduled Events"),
                    },
                  })}
                  ref={publishedAtRef}
                />
              </div>
            )}
          </Section>
        </div>
      </div>
      <EventStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()} disabled={isPending}><T>Back</T></Button>}
        end={
          <Button
            onClick={() => handleSubmit()}
            disabled={!canPublish}
            title={canPublish ? undefined : tr("Finish the missing details to publish")}
            loading={isPending}
          >
            {isDraftEdit ? tr("Publish event") : tr("Create event")}
          </Button>
        }
      />
    </>
  );
}
export default EventReview;
