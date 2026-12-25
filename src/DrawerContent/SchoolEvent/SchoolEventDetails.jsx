import { Fragment } from "react";
import { format, parseISO } from "date-fns";
import { CalendarDays, Heart, MapPin, UserRound, Users } from "lucide-react";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { Badge } from "../../components/Renderer/badges";
import { useGetSchoolEventDetails } from "../../hooks/schoolEvent/useGetSchoolEventDetails";
import { EventIcon } from "../../icons/Icons";
import { eventImageUrl } from "./CreateSchoolEvent/EventContent";
import ImageCarousel from "../../components/image/ImageCarousel";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
// Show the time as it was entered (the API's wall-clock time), not shifted to
// the viewer's timezone: drop any timezone suffix before parsing.
const formatDateTime = (value, pattern = "MMM d, yyyy h:mm a") => {
  const wallClock = value?.match(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?/)?.[0];
  return wallClock ? format(parseISO(wallClock.replace(" ", "T")), pattern) : "-";
};

const parseTags = (tags) => {
  if (!tags) return [];
  if (Array.isArray(tags)) return tags;
  try {
    return JSON.parse(tags);
  } catch {
    return [];
  }
};

function DetailRow({ label, children }) {
  return (
    <>
      <div className="d-flex flex-column gap-1">
        <span className="text-iron-400">{label}</span>
        <span className="fw-medium">{children}</span>
      </div>
      <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
    </>
  );
}

function SchoolEventDetails({ handleClose, drawerData }) {
  const { id: schoolEventId } = drawerData;
  const {
    data: eventDetails,
    isLoading,
    error,
  } = useGetSchoolEventDetails(schoolEventId);
  const event = eventDetails?.data;
  const author = event?.event_author?.autorable;

  return (
    <>
      <div className="drawer-content pt-3 px-2 font-size-sm">
        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            <RectangleSkeleton height="20dvh" width="100%" />
            {[...Array(8)].map((_, index) => (
              <Fragment key={index}>
                <div className="d-flex flex-column gap-2">
                  <RectangleSkeleton height="1dvh" width="25%" />
                  <RectangleSkeleton height="3dvh" width="100%" />
                </div>
              </Fragment>
            ))}
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            {event?.current_images?.length > 0 && (
              <ImageCarousel
                slides={event.current_images.map((image) => ({
                  key: image.id,
                  src: eventImageUrl(image.object_key),
                  alt: event?.title,
                }))}
                height="15rem"
              />
            )}
            <div className="d-flex flex-row align-items-center justify-content-between">
              <div className="d-flex flex-row align-items-center gap-2">
                <div
                  style={{
                    width: "2.5rem",
                    height: "2.5rem",
                    display: "grid",
                    placeItems: "center",
                  }}
                  className="primary-background-50 rounded-2 text-primary-600"
                >
                  <EventIcon />
                </div>
                <div className="d-flex flex-column gap-1">
                  <span className="text-iron-400">
                    {event?.event_category?.name}
                  </span>
                  <span className="fw-semibold">
                    {event?.title || tr("Untitled draft")}
                  </span>
                </div>
              </div>
              <Badge status={event?.status} />
            </div>
            <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
            <div className="d-flex flex-column gap-1">
              <span className="text-iron-400"><T>Description</T></span>
              <RichTextContent content={event?.description} className="fw-light" />
              <div className="d-flex flex-row align-items-center gap-1 flex-wrap">
                {parseTags(event?.tags).map((tag) => (
                  <span
                    key={tag?.id}
                    className="primary-background-100 color-primary rounded-pill px-2"
                    style={{ fontSize: "0.7rem" }}
                  >
                    {tag?.name}
                  </span>
                ))}
              </div>
            </div>
            <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
            <div className="d-flex flex-row align-items-center gap-3 flex-wrap">
              <div className="d-flex flex-row align-items-center gap-1">
                <Users size={14} />
                <span>{event?.invitee_count ?? 0} Invitees</span>
              </div>
              <div className="d-flex flex-row align-items-center gap-1">
                <Heart size={14} />
                <span>{event?.likes_count ?? 0} Likes</span>
              </div>
            </div>
            <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.2} />
            <DetailRow label={tr("Schedule")}>
              <span className="d-flex flex-row align-items-center gap-2">
                <CalendarDays size={14} />
                {formatDateTime(event?.start_date)} —{" "}
                {formatDateTime(event?.end_date)}
              </span>
            </DetailRow>
            <DetailRow label={tr("Location")}>
              <span className="d-flex flex-row align-items-center gap-2">
                <MapPin size={14} />
                {event?.location}
              </span>
            </DetailRow>
            <DetailRow label={tr("Organizer")}>
              <span className="d-flex flex-row align-items-center gap-2">
                <UserRound size={14} />
                {event?.organizer}
              </span>
            </DetailRow>
            <DetailRow label={tr("Event Category")}>
              {event?.event_category?.name ?? "-"}
            </DetailRow>
            <DetailRow label={tr("Publish Date")}>
              {formatDateTime(event?.published_at)}
            </DetailRow>
            <DetailRow label={tr("Expiration Date")}>
              {formatDateTime(event?.expires_at)}
            </DetailRow>
            <span className="text-iron-400"><T>System Info</T></span>
            {author && (
              <DetailRow label={tr("Created By")}>
                {author?.name} {author?.username ? `(@${author.username})` : ""}
              </DetailRow>
            )}
            <DetailRow label={tr("Created At")}>
              {formatDateTime(event?.created_at, "MMM d, yyyy")}
            </DetailRow>
            <div className="d-flex flex-column gap-1">
              <span className="text-iron-400"><T>Updated At</T></span>
              <span className="fw-medium">
                {formatDateTime(event?.updated_at, "MMM d, yyyy")}
              </span>
            </div>
          </div>
        )}
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button onClick={() => handleClose()}>
              <T>Close</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default SchoolEventDetails;
