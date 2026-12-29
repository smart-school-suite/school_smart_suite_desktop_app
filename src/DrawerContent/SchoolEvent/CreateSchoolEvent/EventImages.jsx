import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarDays, ImagePlus, MapPin } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { orderImageItems } from "../../../components/FormComponents/MultiImageUploader";
import { EventWizardHeader } from "../../../ModalContent/Events/CreateEvent";
import {
  markCreateEventDirty,
  toggleRemoveImage,
} from "../../../Slices/schoolEvent/schoolEventSlice";
import { showEventDate } from "../../../utils/schoolEvent/eventTime";
import { EventStepFooter, EventStepIntro } from "./EventWizardSteps";
import { EventImagesField, eventImageUrl, FilePreview } from "./EventContent";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import "../../../styles/formLayout.css";
// How the event card will look with the chosen cover image.
function CoverPreview({ cover, content }) {
  const reduceMotion = useReducedMotion();
  const startsAt = content?.start_date?.value;
  return (
    <div
      className="position-relative overflow-hidden rounded-3 bg-primary-50"
      style={{ height: "13rem" }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {cover ? (
          <motion.div
            key={cover.key}
            className="position-absolute top-0 start-0 w-100 h-100"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.2, 0, 0, 1] }}
          >
            {cover.kind === "saved" ? (
              <img
                src={eventImageUrl(cover.image.object_key)}
                alt={tr("Event cover")}
                className="w-100 h-100 object-fit-cover"
              />
            ) : (
              <FilePreview file={cover.file} />
            )}
          </motion.div>
        ) : (
          <motion.div
            key="empty"
            className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center gap-2 text-primary-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ paddingBottom: "4rem" }}
          >
            <ImagePlus size={24} strokeWidth={1.75} />
            <span className="font-size-sm"><T>Your cover image will appear here</T></span>
          </motion.div>
        )}
      </AnimatePresence>
      <div
        className="position-absolute start-0 end-0 bottom-0 p-2 d-flex flex-column gap-1 text-white"
        style={{
          background:
            "linear-gradient(180deg, rgba(8,48,73,0) 0%, rgba(8,48,73,0.78) 100%)",
        }}
      >
        <span style={{ fontSize: "0.7rem", opacity: 0.85 }}>
          {content?.category?.value?.name ?? tr("Event")}
        </span>
        <span className="fw-semibold">
          {content?.title?.value || tr("Untitled event")}
        </span>
        <div
          className="d-flex flex-row align-items-center gap-3"
          style={{ fontSize: "0.72rem", opacity: 0.9 }}
        >
          {startsAt && (
            <span className="d-flex flex-row align-items-center gap-1">
              <CalendarDays size={12} />
              {showEventDate(startsAt)}
            </span>
          )}
          {content?.location?.value && (
            <span className="d-flex flex-row align-items-center gap-1">
              <MapPin size={12} />
              {content.location.value}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function EventImages({
  handleClose,
  nextStep,
  previousStep,
  images,
  setImages,
  imageOrder,
  setImageOrder,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.schoolEvent.createEvent);
  const items = orderImageItems({
    order: imageOrder,
    existingImages: moduleState?.existingImages,
    removeImageIds: moduleState?.removeImageIds,
    images,
  });
  const cover = items.find((item) => !item.isRemoved);
  const hasImages = Boolean(cover);

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
      />
      <EventStepIntro
        title={tr("Images")}
        description={tr("Optional. The first image is the cover; drag to change the order.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <div className="form-layout gap-3">
          <div className="form-layout__section gap-2">
            <span className="form-layout__heading mb-0"><T>How it will look</T></span>
            <CoverPreview cover={cover} content={moduleState?.content} />
          </div>
          <EventImagesField
            existingImages={moduleState?.existingImages}
            removeImageIds={moduleState?.removeImageIds}
            onToggleRemove={(imageId) =>
              dispatch(toggleRemoveImage({ imageId }))
            }
            images={images}
            onImagesChange={(files) => {
              setImages(files);
              dispatch(markCreateEventDirty());
            }}
            order={imageOrder}
            onOrderChange={(order) => {
              setImageOrder(order);
              dispatch(markCreateEventDirty());
            }}
          />
        </div>
      </div>
      <EventStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()}><T>Back</T></Button>}
        end={
          <Button onClick={() => nextStep()}>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={hasImages ? "next" : "skip"}
                className="d-inline-block"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.15 }}
              >
                {hasImages ? tr("Next") : tr("Skip for now")}
              </motion.span>
            </AnimatePresence>
          </Button>
        }
      />
    </>
  );
}
export default EventImages;
