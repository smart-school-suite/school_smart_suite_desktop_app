import { assetUrl } from "../../../utils/assets";
import {
  TextInput,
  DateTimeRangeInput,
} from "../../../components/FormComponents/InputComponents";
import CustomDropdown, {
  MultiSelectDropdown,
} from "../../../components/Dropdowns/Dropdowns";
import {
  dateTimeRangeValidationSchema,
  nameSchema,
  textareaSchema,
} from "../../../utils/validation";
import { useGetActiveEventCategories } from "../../../hooks/eventCategory/useGetActiveEventCategories";
import { useGetEventTags } from "../../../hooks/schoolEvent/useGetSchoolEventTags";
import { useSelector, useDispatch } from "react-redux";
import {
  setEventContent,
} from "../../../Slices/schoolEvent/schoolEventSlice";
import { useEffect, useRef, useState } from "react";
import { allFieldsValid } from "../../../utils/functions";
import MultiImageUploader from "../../../components/FormComponents/MultiImageUploader";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import {
  EventWizardCancel,
  EventWizardHeader,
} from "../../../ModalContent/Events/CreateEvent";
import { RichTextEditor } from "../../../components/FormComponents/RichTextEditor/RichTextEditor";
import "../../../styles/formLayout.css";
import { FlowNote } from "../../../components/CreationFlow/CreationFlow";
import { eventDuration } from "../../../utils/schoolEvent/eventTime";
import { EventStepFooter, EventStepIntro } from "./EventWizardSteps";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
export const MAX_EVENT_IMAGES = 5;
export const MAX_EVENT_IMAGE_SIZE = 2 * 1024 * 1024;
const EVENT_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const eventImageUrl = (objectKey) => assetUrl(objectKey);

// Thumbnail of an image file picked on this device.
export function FilePreview({ file, style, className }) {
  const [url, setUrl] = useState(null);
  useEffect(() => {
    if (!file) return undefined;
    const objectUrl = URL.createObjectURL(file);
    setUrl(objectUrl);
    return () => URL.revokeObjectURL(objectUrl);
  }, [file]);
  if (!url) return null;
  return (
    <img
      src={url}
      alt={file?.name}
      className={className ?? "object-fit-cover w-100 h-100"}
      style={style}
    />
  );
}

/**
 * Event images: saved images (remove / undo) and new files, up to 5 in total.
 * Used by the create wizard and the update content drawer.
 */
export function EventImagesField({
  existingImages = [],
  removeImageIds = [],
  onToggleRemove,
  images,
  onImagesChange,
  order,
  onOrderChange,
}) {
  return (
    <MultiImageUploader
      label={tr("Event Images")}
      existingImages={existingImages.map((image) => ({
        id: image.id,
        url: eventImageUrl(image.object_key),
      }))}
      removeImageIds={removeImageIds}
      onToggleRemove={onToggleRemove}
      images={images}
      onImagesChange={onImagesChange}
      order={order}
      onOrderChange={onOrderChange}
      maxFiles={MAX_EVENT_IMAGES}
      maxFileSize={MAX_EVENT_IMAGE_SIZE}
      acceptedTypes={EVENT_IMAGE_TYPES}
    />
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="d-flex flex-column gap-1">
      <label className="font-size-sm">
        {label} {hint && <span className="text-iron-400">({hint})</span>}
      </label>
      {children}
    </div>
  );
}

function EventContent({
  handleClose,
  nextStep,
  images,
  imageOrder,
}) {
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError();
  const dispatch = useDispatch();
  const titleRef = useRef();
  const descriptionRef = useRef();
  const tagRef = useRef();
  const categoryRef = useRef();
  const locationRef = useRef();
  const organizerRef = useRef();
  const dateRef = useRef();
  const moduleState = useSelector((state) => state.schoolEvent.createEvent);
  const { data: category, isLoading: isCategoryLoading } =
    useGetActiveEventCategories();
  const { data: tags, isLoading: isTagLoading } = useGetEventTags();

  const setField = (field, payload) =>
    dispatch(
      setEventContent({
        field,
        actionType: "createEvent",
        ...payload,
      }),
    );

  const handlePrevalidation = async () => {
    const title = await titleRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    const tag = await tagRef.current.triggerValidation();
    const category = await categoryRef.current.triggerValidation();
    const startDate = await dateRef.current.preValidateStart();
    const endDate = await dateRef.current.preValidateEnd();
    const location = await locationRef.current.triggerValidation();
    const organizer = await organizerRef.current.triggerValidation();
    return {
      title,
      description,
      tag,
      category,
      startDate,
      endDate,
      location,
      organizer,
    };
  };

  const handleNext = async () => {
    clearFormError();
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Almost there"), tr("Check the highlighted fields."));
      return;
    }
    nextStep();
  };

  const lasts = eventDuration(moduleState?.content?.start_date?.value, moduleState?.content?.end_date?.value);

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
      />
      <EventStepIntro
        title={tr("Event details")}
        description={tr("What it is, when it happens and where.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="form-layout gap-3">
          <div className="form-layout__section gap-2">
            <span className="form-layout__heading mb-0"><T>About the event</T></span>
            <Field label={tr("Title")}>
                <TextInput
                  onChange={(value) => setField("title", { value })}
                  onValidationChange={(isValid) => setField("title", { isValid })}
                  validationSchema={nameSchema({
                    min: 3,
                    max: 150,
                    required: true,
                    messages: {
                      required: tr("Event Title Required"),
                      min: tr("Event Title Must Be Atleast 3 Characters Long"),
                      max: tr("Event Title Must Not Exceed 150 Characters"),
                    },
                  })}
                  value={moduleState?.content?.title?.value}
                  placeholder={tr("e.g. Annual Science Fair")}
                  ref={titleRef}
                />
            </Field>
            <div className="d-flex flex-row gap-2">
              <div className="w-50">
                <Field label={tr("Category")}>
                  <CustomDropdown
                    data={category?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="down"
                    onSelect={(value) =>
                      setField("category", {
                        value: category?.data?.find((g) => g.id === value.id) || {},
                      })
                    }
                    placeholder={tr("Select Event Category")}
                    error={moduleState?.content?.category?.error}
                    isLoading={isCategoryLoading}
                    errorMessage={tr("Event Category Required")}
                    onError={(msg) => setField("category", { error: msg })}
                    ref={categoryRef}
                    value={moduleState?.content?.category?.value?.id}
                  />
                </Field>
              </div>
              <div className="w-50">
                <Field label={tr("Tags")} hint={tr("up to 5")}>
                  <MultiSelectDropdown
                    data={tags?.data || []}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    direction="down"
                    isLoading={isTagLoading}
                    placeholder={tr("Select Tags")}
                    errorMessage={tr("School Event Tags Required")}
                    onSelect={(selectedIds) => {
                      if (selectedIds.length > 5) {
                        setClientError(
                          tr("Max Amount Reached"),
                          tr("You can only select from 1 - 5 tags maximum"),
                        );
                        return;
                      }
                      setField("tags", {
                        value: tags?.data.filter((t) =>
                          selectedIds.some((id) => id.id == t.id),
                        ),
                      });
                    }}
                    onError={(error) => setField("tags", { error })}
                    error={moduleState?.content?.tags?.error}
                    ref={tagRef}
                    value={moduleState?.content?.tags?.value}
                  />
                </Field>
              </div>
            </div>
            <Field label={tr("Description")}>
                <RichTextEditor
                  onChange={(value) => setField("description", { value })}
                  onValidationChange={(isValid) =>
                    setField("description", { isValid })
                  }
                  value={moduleState?.content?.description?.value}
                  placeholder={tr("Enter School Event Description")}
                  validationSchema={textareaSchema({
                    min: 10,
                    max: 5000,
                    required: true,
                    messages: {
                      required: tr("School Event Description Required"),
                      min: tr("School Event Description Must Be Atleast 10 Characters Long"),
                      max: tr("School Event Description Must Not Exceed 5000 Characters"),
                    },
                  })}
                  ref={descriptionRef}
                />
            </Field>
          </div>
          <div className="form-layout__section gap-2">
            <span className="form-layout__heading mb-0"><T>When</T></span>
            <DateTimeRangeInput
              startValue={moduleState?.content?.start_date?.value}
              endValue={moduleState?.content?.end_date?.value}
              onStartDateTimeChange={(value) => setField("start_date", { value })}
              onEndDateTimeChange={(value) => setField("end_date", { value })}
              onStartDateTimeValidationChange={(isValid) =>
                setField("start_date", { isValid })
              }
              onEndDateTimeValidationChange={(isValid) =>
                setField("end_date", { isValid })
              }
              validationSchema={dateTimeRangeValidationSchema({
                futureOrNow: true,
                required: true,
                allowPast: false,
              })}
              startDateLabel={tr("Starts")}
              endDateLabel={tr("Ends")}
              ref={dateRef}
            />
            {lasts && <FlowNote>{tr("Lasts {{duration}}", { duration: lasts })}</FlowNote>}
          </div>
          <div className="form-layout__section gap-2">
            <span className="form-layout__heading mb-0"><T>Where</T></span>
            <div className="d-flex flex-row gap-2">
              <div className="w-50">
                <Field label={tr("Location")}>
                  <TextInput
                    onChange={(value) => setField("location", { value })}
                    onValidationChange={(isValid) => setField("location", { isValid })}
                    validationSchema={nameSchema({
                      min: 3,
                      max: 150,
                      required: true,
                      messages: {
                        required: tr("Event Location Required"),
                        min: tr("Event Location Must Be Atleast 3 Characters Long"),
                        max: tr("Event Location Must Not Exceed 150 Characters"),
                      },
                    })}
                    value={moduleState?.content?.location?.value}
                    placeholder={tr("e.g. Main hall")}
                    ref={locationRef}
                  />
                </Field>
              </div>
              <div className="w-50">
                <Field label={tr("Organizer")}>
                  <TextInput
                    onChange={(value) => setField("organizer", { value })}
                    onValidationChange={(isValid) =>
                      setField("organizer", { isValid })
                    }
                    validationSchema={nameSchema({
                      min: 3,
                      max: 200,
                      required: true,
                      messages: {
                        required: tr("Event Organizer Required"),
                        min: tr("Event Organizer Must Be Atleast 3 Characters Long"),
                        max: tr("Event Organizer Must Not Exceed 200 Characters"),
                      },
                    })}
                    value={moduleState?.content?.organizer?.value}
                    placeholder={tr("e.g. Science department")}
                    ref={organizerRef}
                  />
                </Field>
              </div>
            </div>
          </div>
        </div>
      </div>
      <EventStepFooter
        start={<EventWizardCancel handleClose={handleClose} images={images} imageOrder={imageOrder} label={tr("Cancel")} />}
        end={<Button onClick={() => handleNext()}><T>Next</T></Button>}
      />
    </>
  );
}
export default EventContent;
