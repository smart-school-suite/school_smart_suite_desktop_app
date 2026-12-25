import { assetUrl } from "../../../utils/assets";
import {
  TextInput,
  DateTimeRangeInput,
} from "../../../components/FormComponents/InputComponents";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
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

function EventContent({
  handleClose,
  currentStep,
  nextStep,
  fullStep,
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
      setClientError(
        tr("Invalid Fields"),
        tr("Some Fields are invalid please ensure that all fields are valid before proceeding to the next step"),
      );
      return;
    }
    nextStep();
  };

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
      />
      <div className="d-flex flex-row align-items-center justify-content-between font-size-sm px-2 pt-2">
        <div className="d-flex flex-column">
          <span className="fw-medium"><T>Event content</T></span>
          <p className="text-iron-400">
            <T>Give your event a clear identity, schedule and venue.</T>
          </p>
        </div>
        <div className="d-flex flex-row align-items-center gap-1 fw-semibold text-capitalize">
          <span>step</span>
          <span>{currentStep}</span>
          <span>of</span>
          <span>{fullStep}</span>
          <span><T>Completed</T></span>
        </div>
      </div>
      <div
        className="drawer-content px-2 pt-2 font-size-sm"
        style={{ paddingBottom: "10rem" }}
      >
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-3"
        />
        <div className="form-layout">
          <div className="form-layout__section">
            <span className="form-layout__heading"><T>Event Details</T></span>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Category</T></span>
              <CustomDropdown
                data={category?.data || []}
                displayKey={["name"]}
                valueKey={["id"]}
                direction="up"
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
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Tags</T></span>
              <MultiSelectDropdown
                data={tags?.data || []}
                displayKey={["name"]}
                valueKey={["id"]}
                direction="up"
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
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Title</T></span>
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
                placeholder={"e.g Annual School Science Fair"}
                ref={titleRef}
              />
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Description</T></span>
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
            </div>
          </div>
          <div className="form-layout__section">
            <span className="form-layout__heading"><T>Schedule</T></span>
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
              startDateLabel={tr("Starts At")}
              endDateLabel={tr("Ends At")}
              ref={dateRef}
            />
          </div>
          <div className="form-layout__section">
            <span className="form-layout__heading"><T>Location & Organizer</T></span>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Location</T></span>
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
                placeholder={"e.g Main School Hall"}
                ref={locationRef}
              />
            </div>
            <div className="d-flex flex-column gap-1">
              <span className="fw-medium"><T>Organizer</T></span>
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
                placeholder={"e.g Science Department"}
                ref={organizerRef}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <EventWizardCancel
              handleClose={handleClose}
              images={images}
              imageOrder={imageOrder}
            />
            <Button onClick={() => handleNext()}>
              <T>Next</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default EventContent;
