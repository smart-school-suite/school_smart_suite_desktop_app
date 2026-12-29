import { formatDistanceToNowStrict, isValid, parseISO } from "date-fns";
import { CalendarClock, Eye, FilePen, Info, Megaphone, TimerOff } from "lucide-react";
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
  ShareRow,
  hasText,
} from "../../components/Details/DrawerParts";
import { useGetAnnouncementDetails } from "../../hooks/announcement/useGetAnnouncementDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const DAY_TIME = "dd MMM yyyy, HH:mm";
const ACTORS = {
  get student() { return tr("Students"); },
  get teacher() { return tr("Teachers"); },
  get admin() { return tr("Admins"); },
};

const AUTHOR_TYPES = {
  get admin() { return tr("Admin"); },
  get teacher() { return tr("Teacher"); },
};

const toDate = (value) => {
  if (!value) return null;
  const date = parseISO(String(value));
  return isValid(date) ? date : null;
};

/** "in 5 hours", "3 days ago". */
const relative = (value) => {
  const date = toDate(value);
  return date ? formatDistanceToNowStrict(date, { addSuffix: true }) : null;
};

/** Labels store their colours as JSON text (or an object): { color_light, color_thick }. */
const labelColors = (label) => {
  try {
    const color = typeof label?.color === "string" ? JSON.parse(label.color) : label?.color;
    return color && typeof color === "object" ? color : null;
  } catch {
    return null;
  }
};

/** Tags arrive as JSON text (sometimes twice encoded) from older responses: the overview has them decoded. */
const tagsOf = (announcement) => {
  if (Array.isArray(announcement.overview?.tags)) return announcement.overview.tags;
  let value = announcement.tags;
  try {
    while (typeof value === "string") value = JSON.parse(value);
  } catch {
    return [];
  }
  return Array.isArray(value) ? value : [];
};

/**
 * What the announcement's state means right now, and what happens next.
 * The status is the server's view (an active announcement past its expiry
 * reads as expired).
 */
function stateOf(announcement) {
  const state = announcement.overview?.state ?? {};
  const status = state.status ?? announcement.status;
  const published = formatDate(announcement.published_at, DAY_TIME);
  const expires = formatDate(announcement.expires_at, DAY_TIME);
  switch (status) {
    case "draft":
      return {
        status,
        icon: FilePen,
        note: tr("A draft is seen by no one but admins. Publish it, or give it a date, to send it to its audience."),
        facts: [
          { label: tr("Last edited"), value: relative(announcement.updated_at) ?? "—" },
          { label: tr("Created"), value: formatDate(announcement.created_at, "dd MMM yyyy") },
        ],
      };
    case "scheduled":
      return {
        status,
        icon: CalendarClock,
        note: tr("Goes out {{when}} ({{date}}). Its audience is notified then, and sees it until {{expires}}.", {
          when: relative(announcement.published_at) ?? "",
          date: published,
          expires,
        }),
        facts: [
          { label: tr("Publishes"), value: relative(announcement.published_at) ?? "—" },
          { label: tr("Expires"), value: formatDate(announcement.expires_at, "dd MMM yyyy") },
        ],
      };
    case "expired":
      return {
        status,
        icon: TimerOff,
        note: tr("No longer shown to its audience: it expired {{when}} ({{date}}).", {
          when: relative(announcement.expires_at) ?? "",
          date: expires,
        }),
        facts: [
          { label: tr("Published"), value: formatDate(announcement.published_at, "dd MMM yyyy") },
          { label: tr("Expired"), value: formatDate(announcement.expires_at, "dd MMM yyyy") },
        ],
      };
    default:
      return {
        status,
        icon: Eye,
        note: tr("Live: its audience can see it until {{date}} ({{when}}).", {
          date: expires,
          when: relative(announcement.expires_at) ?? "",
        }),
        facts: [
          { label: tr("Published"), value: formatDate(announcement.published_at, "dd MMM yyyy") },
          { label: tr("Expires"), value: relative(announcement.expires_at) ?? "—" },
        ],
      };
  }
}

function StatusNote({ icon: Icon, children }) {
  return (
    <div className="d-flex flex-row align-items-start gap-2 border rounded-3 p-2">
      <Icon size={15} strokeWidth={1.75} className="text-primary-500 flex-shrink-0" style={{ marginTop: 2 }} />
      <span className="text-iron-600">{children}</span>
    </div>
  );
}

export function LabelChip({ label }) {
  if (!label?.name) return null;
  const colors = labelColors(label);
  return (
    <span
      className="d-inline-flex align-items-center px-2 rounded-pill font-size-xs text-capitalize"
      style={colors ? { background: colors.color_light, color: colors.color_thick } : undefined}
    >
      {label.name}
    </span>
  );
}

/** "Software Engineering, Networking". */
const names = (list) => (list?.length ? list.join(", ") : null);

function AudienceGroup({ group, last }) {
  const parts = [
    names(group.departments) && tr("Departments: {{names}}", { names: names(group.departments) }),
    names(group.specialties) && tr("Specialties: {{names}}", { names: names(group.specialties) }),
    names(group.levels) && tr("Levels: {{names}}", { names: names(group.levels) }),
    group.individual_count > 0 && tr("{{count}} picked one by one", { count: group.individual_count }),
  ].filter(Boolean);
  return (
    <div className={`d-flex flex-column gap-1 p-2 ${last ? "" : "border-bottom"}`}>
      <span className="fw-semibold">{ACTORS[group.actor] ?? group.actor}</span>
      {parts.length ? (
        parts.map((part) => (
          <span key={part} className="font-size-xs text-iron-500">{part}</span>
        ))
      ) : (
        <span className="font-size-xs text-iron-500"><T>All of them</T></span>
      )}
    </div>
  );
}

function AnnouncementDetails({ handleClose, drawerData }) {
  const { id: announcementId } = drawerData ?? {};
  const { data, isLoading, error } = useGetAnnouncementDetails(announcementId);
  const announcement = data?.data ?? {};
  const overview = announcement.overview ?? {};
  const state = stateOf(announcement);
  const reach = overview.reach ?? { total: 0, seen: 0, by_actor: [] };
  const audience = overview.audience;
  const tags = tagsOf(announcement);
  const category = announcement.announcement_category;
  const sent = state.status === "active" || state.status === "expired";
  const seenPercent = reach.total ? Math.round((reach.seen / reach.total) * 100) : 0;

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 3, 2, 3]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={Megaphone}
              title={announcement.title}
              subtitle={[category?.name, overview.author?.name && tr("by {{name}}", { name: overview.author.name })]
                .filter(Boolean)
                .join(" · ")}
              badge={state.status && <Badge status={state.status} />}
              facts={[
                ...state.facts,
                sent
                  ? { label: tr("Seen"), value: reach.total ? `${reach.seen} / ${reach.total}` : "—" }
                  : { label: tr("Audience"), value: audience?.school_wide
                        ? tr("Whole school")
                        : audience?.groups?.length
                          ? tr("{{count}} groups", { count: audience.groups.length })
                          : tr("Not chosen") },
              ]}
            />

            <StatusNote icon={Info}>{state.note}</StatusNote>

            <Section title={tr("Message")} aside={<LabelChip label={announcement.announcement_label} />}>
              <Card padded>
                {hasText(announcement.content) ? (
                  <RichTextContent content={announcement.content} />
                ) : (
                  <span className="text-iron-500"><T>This announcement has no message yet.</T></span>
                )}
                {tags.length > 0 && (
                  <div className="d-flex flex-row flex-wrap gap-1 pt-1">
                    {tags.map((tag) => (
                      <span key={tag.id ?? tag.name} className="primary-background-50 color-primary rounded-pill px-2 font-size-xs">
                        {tag.name}
                      </span>
                    ))}
                  </div>
                )}
              </Card>
            </Section>

            <Section title={tr("Who it's for")}>
              {!audience ? (
                <EmptyLine><T>The audience could not be read.</T></EmptyLine>
              ) : audience.school_wide ? (
                <EmptyLine><T>The whole school: every student, teacher and admin.</T></EmptyLine>
              ) : audience.groups?.length ? (
                <Card>
                  {audience.groups.map((group, index) => (
                    <AudienceGroup key={group.actor} group={group} last={index === audience.groups.length - 1} />
                  ))}
                </Card>
              ) : (
                <EmptyLine>
                  {state.status === "draft"
                    ? tr("No audience chosen yet. Choose one before publishing.")
                    : tr("No audience was chosen.")}
                </EmptyLine>
              )}
            </Section>

            {sent && (
              <Section
                title={tr("Reach")}
                aside={
                  reach.total > 0 && (
                    <span className="font-size-xs text-iron-500">
                      {tr("{{seen}} of {{total}} seen · {{percent}}%", { seen: reach.seen, total: reach.total, percent: seenPercent })}
                    </span>
                  )
                }
              >
                {reach.by_actor?.length ? (
                  <Card>
                    {reach.by_actor.map((row, index) => (
                      <ShareRow
                        key={row.actor}
                        label={ACTORS[row.actor] ?? row.actor}
                        hint={tr("{{count}} sent", { count: row.total })}
                        count={row.seen}
                        total={row.total}
                        last={index === reach.by_actor.length - 1}
                      />
                    ))}
                  </Card>
                ) : (
                  <EmptyLine><T>It was not sent to anyone.</T></EmptyLine>
                )}
              </Section>
            )}

            <Section title={tr("Category")}>
              <Card padded>
                <span className="fw-semibold">{category?.name ?? tr("No category")}</span>
                {hasText(category?.description) && (
                  <RichTextContent content={category.description} className="text-iron-500" />
                )}
              </Card>
            </Section>

            <Section title={tr("Timeline")}>
              <Card padded>
                <Row label={tr("Created")}>{formatDate(announcement.created_at, DAY_TIME)}</Row>
                <Row label={tr("Last updated")}>{formatDate(announcement.updated_at, DAY_TIME)}</Row>
                <Row label={state.status === "scheduled" ? tr("Publishes") : tr("Published")}>
                  {announcement.published_at ? formatDate(announcement.published_at, DAY_TIME) : tr("Not yet")}
                </Row>
                <Row label={state.status === "expired" ? tr("Expired") : tr("Expires")}>
                  {announcement.expires_at ? formatDate(announcement.expires_at, DAY_TIME) : tr("Not set")}
                </Row>
                {overview.state?.notification_sent_at && (
                  <Row label={tr("Notification sent")}>{formatDate(overview.state.notification_sent_at, DAY_TIME)}</Row>
                )}
                {overview.author?.name && (
                  <Row label={tr("Written by")}>
                    {overview.author.name}
                    {AUTHOR_TYPES[overview.author.type] && <span className="text-iron-500"> · {AUTHOR_TYPES[overview.author.type]}</span>}
                  </Row>
                )}
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}

export default AnnouncementDetails;
