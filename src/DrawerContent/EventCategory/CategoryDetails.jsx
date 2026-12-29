import { CalendarClock, CalendarDays, MapPin } from "lucide-react";
import { Badge } from "../../components/Renderer/badges";
import { NotFoundError } from "../../components/errors/Error";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import {
  Card,
  CloseFooter,
  DetailsSkeleton,
  EmptyLine,
  HeaderCard,
  Section,
  SplitBar,
  hasText,
} from "../../components/Details/DrawerParts";
import { useGetEventCategoryDetails } from "../../hooks/eventCategory/useGetEventCategoryDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import { showEventDate, showEventRange } from "../../utils/schoolEvent/eventTime";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const DAY = "dd MMM yyyy";

/** The states an event goes through, in order. Colours follow the status badges: live is green, over is grey. */
const STATES = [
  { key: "draft", get label() { return tr("Drafts"); }, color: "bg-old-lace-400" },
  { key: "scheduled", get label() { return tr("Scheduled"); }, color: "bg-primary-500" },
  { key: "active", get label() { return tr("Active"); }, color: "bg-fern-500" },
  { key: "expired", get label() { return tr("Expired"); }, color: "bg-iron-300" },
];

/** "Fri 8 Jan 2027, 08:00 – 17:00", or a quiet "No date yet" for a draft. */
const whenOf = (event) =>
  showEventRange(event.start_date, event.end_date) ??
  (event.start_date ? showEventDate(event.start_date) : tr("No date yet"));

function EventItem({ event, last }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-semibold text-truncate" title={event.title ?? undefined}>
          {event.title || tr("Untitled event")}
        </span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[whenOf(event), event.location].filter(Boolean).join(" · ")}
        </span>
      </div>
      {event.status && <Badge status={event.status} />}
    </div>
  );
}

function NextEvent({ event }) {
  return (
    <Card padded>
      <div className="d-flex flex-row align-items-start gap-2">
        <span
          className="d-grid flex-shrink-0 rounded-3 bg-primary-100 text-primary-600"
          style={{ width: "2.25rem", height: "2.25rem", placeItems: "center" }}
          aria-hidden="true"
        >
          <CalendarClock size={16} strokeWidth={1.75} />
        </span>
        <div className="d-flex flex-column gap-1 overflow-hidden flex-grow-1">
          <span className="fw-semibold text-truncate">{event.title || tr("Untitled event")}</span>
          <span className="d-flex flex-row align-items-center gap-1 font-size-xs text-iron-500">
            <CalendarDays size={12} strokeWidth={1.75} aria-hidden="true" />
            {whenOf(event)}
          </span>
          {event.location && (
            <span className="d-flex flex-row align-items-center gap-1 font-size-xs text-iron-500 text-truncate">
              <MapPin size={12} strokeWidth={1.75} aria-hidden="true" />
              {event.location}
            </span>
          )}
        </div>
        {event.status && <Badge status={event.status} />}
      </div>
    </Card>
  );
}

/**
 * An event category: what it is for, how many events use it and in which
 * state they are, what is on now and next, and the latest events.
 */
function CategoryDetails({ handleClose, drawerData }) {
  const categoryId = drawerData?.id;
  const { data, isLoading, error } = useGetEventCategoryDetails(categoryId);
  const category = data?.data ?? {};
  const overview = category.overview ?? {};
  const byState = overview.by_state ?? {};
  const total = overview.event_count ?? 0;
  const latest = overview.latest ?? [];
  const parts = STATES.map((state) => ({ ...state, count: byState[state.key] ?? 0 }));
  // status is a boolean on event categories
  const status = category.status === undefined ? null : category.status ? "active" : "inactive";

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 2, 3, 4, 3]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={CalendarDays}
              title={category.name}
              subtitle={tr("Event category · created {{date}}", { date: formatDate(category.created_at, DAY) })}
              badge={status && <Badge status={status} />}
              facts={[
                { label: tr("Events"), value: total },
                { label: tr("On now"), value: overview.happening_now ?? 0 },
                { label: tr("Upcoming"), value: overview.upcoming ?? 0 },
                { label: tr("Drafts"), value: byState.draft ?? 0 },
              ]}
            />

            {status === "inactive" && (
              <span className="rounded-3 p-2 bg-warning-subtle text-warning-emphasis">
                <T>This category is inactive: it cannot be picked for new events. Events already in it keep it.</T>
              </span>
            )}

            <Section title={tr("Description")}>
              <Card padded>
                {hasText(category.description) ? (
                  <RichTextContent content={category.description} />
                ) : (
                  <span className="text-iron-500"><T>No description was added for this category.</T></span>
                )}
              </Card>
            </Section>

            <Section title={tr("Next event")}>
              {overview.next_event ? (
                <NextEvent event={overview.next_event} />
              ) : (
                <EmptyLine><T>No upcoming event in this category.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Events by state")}>
              <Card>
                <SplitBar
                  title={total === 1 ? tr("1 event") : tr("{{count}} events", { count: total })}
                  parts={parts}
                  total={total}
                  emptyText={tr("None yet")}
                  last
                />
              </Card>
            </Section>

            <Section
              title={tr("Latest events")}
              aside={
                total > latest.length && (
                  <span className="font-size-xs text-iron-500">
                    {tr("{{shown}} of {{total}}", { shown: latest.length, total })}
                  </span>
                )
              }
            >
              {latest.length ? (
                <Card>
                  {latest.map((event, index) => (
                    <EventItem key={event.id} event={event} last={index === latest.length - 1} />
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No event uses this category yet.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("Record")}>
              <Card padded>
                <Row label={tr("Created")}>{formatDate(category.created_at)}</Row>
                <Row label={tr("Last updated")}>{formatDate(category.updated_at)}</Row>
                <Row label={tr("Last used")}>
                  {overview.last_used_at ? formatDate(overview.last_used_at) : tr("Never")}
                </Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default CategoryDetails;
