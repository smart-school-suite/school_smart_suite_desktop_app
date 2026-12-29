import { differenceInCalendarDays, differenceInMinutes, format, isSameDay, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import { useGetSchoolEventDetails } from "../../hooks/schoolEvent/useGetSchoolEventDetails";
import { eventImageUrl } from "./CreateSchoolEvent/EventContent";
import ImageCarousel from "../../components/image/ImageCarousel";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  HeaderCard,
  Section,
  ShareRow,
  hasText,
} from "../../components/Details/DrawerParts";
import { Row } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

// Event times are the wall-clock time the school entered: read them without
// any timezone suffix, so they are not shifted to the viewer's timezone.
const wallClock = (value) => {
  const text = String(value ?? "").match(/^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(:\d{2})?/)?.[0];
  return text ? parseISO(text.replace(" ", "T")) : null;
};
const DAY_TIME = "EEE d MMM yyyy, HH:mm";
const showDate = (value, pattern = DAY_TIME) => {
  const date = wallClock(value);
  return date ? format(date, pattern) : "—";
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

const count = (n, one, many) => (n === 1 ? tr(one) : tr(many, { count: n }));

/** How long the event lasts: "45 min", "3 h 30 min", "2 days". */
function duration(start, end) {
  if (!start || !end || end < start) return null;
  const days = differenceInCalendarDays(end, start);
  if (days >= 1) return count(days + 1, "1 day", "{{count}} days");
  const minutes = differenceInMinutes(end, start);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!hours) return tr("{{count}} min", { count: rest });
  return rest ? tr("{{hours}} h {{minutes}} min", { hours, minutes: rest }) : tr("{{count}} h", { count: hours });
}

/** Where the event stands in time: "In 3 days", "Today", "Happening now", "Ended". */
function timing(start, end) {
  if (!start) return null;
  const now = new Date();
  if (end && end < now) return tr("Ended");
  if (start <= now) return tr("Happening now");
  const days = differenceInCalendarDays(start, now);
  if (days === 0) return tr("Today");
  if (days === 1) return tr("Tomorrow");
  return tr("In {{count}} days", { count: days });
}

const GROUPS = [
  { key: "students", label: () => tr("Students") },
  { key: "teachers", label: () => tr("Teachers") },
  { key: "admins", label: () => tr("Admins") },
];

/*
 * A school event: when and where it happens, what it is about, who was
 * invited and how it was published.
 */
function SchoolEventDetails({ handleClose, drawerData }) {
  const { id: schoolEventId } = drawerData ?? {};
  const { data, isLoading, error } = useGetSchoolEventDetails(schoolEventId);
  const event = data?.data ?? {};
  const author = event.event_author?.autorable;
  const start = wallClock(event.start_date);
  const end = wallClock(event.end_date);
  const tags = parseTags(event.tags);
  const invited = event.invitee_count ?? 0;
  const breakdown = event.invitee_breakdown ?? {};
  const isDraft = event.status === "draft";

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[4, 3, 3, 3]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            {event.current_images?.length > 0 && (
              <ImageCarousel
                slides={event.current_images.map((image) => ({
                  key: image.id,
                  src: eventImageUrl(image.object_key),
                  alt: event.title,
                }))}
                height="15rem"
              />
            )}

            <HeaderCard
              icon={CalendarDays}
              title={event.title || tr("Untitled draft")}
              subtitle={event.event_category?.name}
              badge={event.status && <Badge status={event.status} />}
              facts={[
                { label: tr("When"), value: timing(start, end) },
                { label: tr("Invited"), value: isDraft ? null : invited },
                { label: tr("Likes"), value: event.likes_count ?? 0 },
              ]}
            />

            <Section title={tr("When and where")}>
              <Card padded>
                <Row label={tr("Starts")}>{showDate(event.start_date)}</Row>
                <Row label={tr("Ends")}>
                  {start && end && isSameDay(start, end) ? showDate(event.end_date, "HH:mm") : showDate(event.end_date)}
                </Row>
                {duration(start, end) && <Row label={tr("Lasts")}>{duration(start, end)}</Row>}
                <Row label={tr("Location")}>{event.location || "—"}</Row>
                <Row label={tr("Organizer")}>{event.organizer || "—"}</Row>
              </Card>
            </Section>

            <Section title={tr("About")}>
              {hasText(event.description) || tags.length ? (
                <Card padded>
                  {hasText(event.description) && <RichTextContent content={event.description} />}
                  {tags.length > 0 && (
                    <div className="d-flex flex-row flex-wrap align-items-center gap-1">
                      {tags.map((tag) => (
                        <span
                          key={tag?.id ?? tag?.name}
                          className="primary-background-100 color-primary rounded-pill px-2 font-size-xs"
                        >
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
              title={tr("Invited")}
              aside={event.school_wide && <span className="font-size-xs text-iron-500"><T>Whole school</T></span>}
            >
              {isDraft ? (
                <EmptyLine><T>People are invited when the event is published.</T></EmptyLine>
              ) : invited ? (
                <Card>
                  {GROUPS.map((group, index) => (
                    <ShareRow
                      key={group.key}
                      label={group.label()}
                      count={breakdown[group.key] ?? 0}
                      total={invited}
                      last={index === GROUPS.length - 1}
                    />
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>Nobody was invited to this event.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Publishing")}>
              <Card padded>
                <Row label={tr("Published")}>{isDraft ? tr("Not yet") : showDate(event.published_at)}</Row>
                {event.expires_at && showDate(event.expires_at) !== showDate(event.end_date) && (
                  <Row label={tr("Visible until")}>{showDate(event.expires_at)}</Row>
                )}
                {!isDraft && (
                  <Row label={tr("Invitations sent")}>
                    {event.notification_sent_at ? showDate(event.notification_sent_at) : tr("Not yet")}
                  </Row>
                )}
                <Row label={tr("Created by")}>
                  {author ? `${author.name ?? ""}${author.username ? ` · @${author.username}` : ""}` : "—"}
                </Row>
                <Row label={tr("Created")}>{showDate(event.created_at, "d MMM yyyy")}</Row>
                <Row label={tr("Last updated")}>{showDate(event.updated_at, "d MMM yyyy")}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default SchoolEventDetails;
