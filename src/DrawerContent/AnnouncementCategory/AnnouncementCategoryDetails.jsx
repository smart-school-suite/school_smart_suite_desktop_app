import { FolderOpen } from "lucide-react";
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
import { useGetAnnouncementCategoryDetails } from "../../hooks/announcement/useGetAnnouncementCategoryDetails";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const DAY = "dd MMM yyyy";

/** The states an announcement goes through, in order. Colours follow the status badges: live is green, over is grey. */
const STATES = [
  { key: "draft", get label() { return tr("Drafts"); }, color: "bg-old-lace-400" },
  { key: "scheduled", get label() { return tr("Scheduled"); }, color: "bg-primary-500" },
  { key: "active", get label() { return tr("Active"); }, color: "bg-fern-500" },
  { key: "expired", get label() { return tr("Expired"); }, color: "bg-iron-300" },
];

/** The date that says most about an announcement in its state. */
function whenOf(item) {
  switch (item.status) {
    case "draft":
      return tr("Edited {{date}}", { date: formatDate(item.updated_at, DAY) });
    case "scheduled":
      return tr("Publishes {{date}}", { date: formatDate(item.published_at, DAY) });
    case "expired":
      return tr("Expired {{date}}", { date: formatDate(item.expires_at, DAY) });
    default:
      return tr("Until {{date}}", { date: formatDate(item.expires_at, DAY) });
  }
}

function LatestItem({ item, last }) {
  return (
    <div className={`d-flex flex-row align-items-center gap-2 p-2 ${last ? "" : "border-bottom"}`}>
      <div className="d-flex flex-column overflow-hidden flex-grow-1">
        <span className="fw-semibold text-truncate" title={item.title}>{item.title || "—"}</span>
        <span className="font-size-xs text-iron-500 text-truncate">
          {[item.label && <span key="label" className="text-capitalize">{item.label}</span>, whenOf(item)]
            .filter(Boolean)
            .reduce((all, part, index) => (index ? [...all, " · ", part] : [part]), [])}
        </span>
      </div>
      {item.status && <Badge status={item.status} />}
    </div>
  );
}

/**
 * An announcement category: what it is for, how many announcements use it
 * and in which state they are, and the latest ones.
 */
function AnnouncementCategoryDetails({ handleClose, drawerData }) {
  const categoryId = drawerData?.id;
  const { data, isLoading, error } = useGetAnnouncementCategoryDetails(categoryId);
  const category = data?.data ?? {};
  const overview = category.overview ?? {};
  const byState = overview.by_state ?? {};
  const total = overview.announcement_count ?? 0;
  const latest = overview.latest ?? [];
  const parts = STATES.map((state) => ({ ...state, count: byState[state.key] ?? 0 }));

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[2, 2, 4, 3]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={FolderOpen}
              title={category.name}
              subtitle={tr("Announcement category · created {{date}}", { date: formatDate(category.created_at, DAY) })}
              badge={category.status && <Badge status={category.status} />}
              facts={[
                { label: tr("Announcements"), value: total },
                { label: tr("Active"), value: byState.active ?? 0 },
                { label: tr("Scheduled"), value: byState.scheduled ?? 0 },
                { label: tr("Drafts"), value: byState.draft ?? 0 },
              ]}
            />

            <Section title={tr("Description")}>
              <Card padded>
                {hasText(category.description) ? (
                  <RichTextContent content={category.description} />
                ) : (
                  <span className="text-iron-500"><T>No description was added for this category.</T></span>
                )}
              </Card>
            </Section>

            <Section title={tr("Announcements by state")}>
              <Card>
                <SplitBar
                  title={tr("{{count}} announcements", { count: total })}
                  parts={parts}
                  total={total}
                  emptyText={tr("None yet")}
                  last
                />
              </Card>
            </Section>

            <Section
              title={tr("Latest announcements")}
              aside={total > latest.length && <span className="font-size-xs text-iron-500">{tr("{{shown}} of {{total}}", { shown: latest.length, total })}</span>}
            >
              {latest.length ? (
                <Card>
                  {latest.map((item, index) => (
                    <LatestItem key={item.id} item={item} last={index === latest.length - 1} />
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No announcement uses this category yet.</T></EmptyLine>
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

export default AnnouncementCategoryDetails;
