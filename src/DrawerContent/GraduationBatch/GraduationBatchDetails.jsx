import { CalendarRange, GraduationCap, MapPin } from "lucide-react";
import { Badge, BADGE_CONTEXT, APP_STATUS } from "@/components/Renderer/badges";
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
  SplitBar,
  hasText,
} from "../../components/Details/DrawerParts";
import { useGetGraduationBatchDetails } from "../../hooks/graduationBatch/useGetGraduationBatchDetails";
import { formatNumber } from "../../utils/functions";
import { Row, formatDate } from "../Finance/FeeTransactionDetails";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";

const count = (value) => formatNumber(Number(value ?? 0));
const when = (value, fallback = "—") => (value ? formatDate(value) : fallback);
const day = (value, fallback) => (value ? formatDate(value, "EEE d MMM yyyy") : fallback);

const parts = (counts, config) =>
  config.map(({ key, label, color }) => ({ key, label, color, count: Number(counts?.[key] ?? 0) }));

function InfoLine({ icon: LineIcon, label, children }) {
  return (
    <div className="d-flex flex-row align-items-start gap-2">
      <LineIcon size={14} className="text-iron-400 flex-shrink-0 mt-1" />
      <div className="d-flex flex-column overflow-hidden">
        <span className="text-break">{children}</span>
        <span className="font-size-xs text-iron-500">{label}</span>
      </div>
    </div>
  );
}

function GraduationBatchDetails({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetGraduationBatchDetails(drawerData?.id);
  const batch = data?.data ?? {};
  const year = batch.academic_year;
  const total = Number(batch.total_graduates ?? 0);
  const specialties = [...(batch.specialties ?? [])].sort((a, b) => (b.graduates ?? 0) - (a.graduates ?? 0));

  const status = parts(batch.status_counts, [
    { key: "alumni", label: tr("Alumni"), color: "bg-fern-500" },
    { key: "continuing", label: tr("Continuing studies"), color: "bg-primary-500" },
    { key: "pending", label: tr("Pending"), color: "bg-iron-300" },
  ]);
  const eligibility = parts(batch.eligibility_counts, [
    { key: "eligible", label: tr("Eligible"), color: "bg-fern-500" },
    { key: "pending_review", label: tr("Pending review"), color: "bg-old-lace-400" },
    { key: "ineligible", label: tr("Ineligible"), color: "bg-red-400" },
  ]);
  const clearance = parts(batch.clearance_counts, [
    { key: "cleared", label: tr("Has clearance"), color: "bg-fern-500" },
    { key: "pending", label: tr("Pending"), color: "bg-old-lace-400" },
    { key: "blocked", label: tr("Blocked"), color: "bg-red-400" },
  ]);
  const alumni = status.find((part) => part.key === "alumni")?.count ?? 0;
  const eligible = eligibility.find((part) => part.key === "eligible")?.count ?? 0;

  const dates =
    batch.graduation_start_date || batch.graduation_end_date
      ? [day(batch.graduation_start_date, tr("Not scheduled")), day(batch.graduation_end_date, tr("Not scheduled"))].join(" – ")
      : tr("Not scheduled");

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        {isLoading ? (
          <DetailsSkeleton sections={[3, 3, 3, 2]} />
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title) ?? tr("Graduation Batch Not Found")}
            description={translateServer(error?.response?.data?.errors?.description) ?? tr("Unable to load graduation batch details. Please try again.")}
          />
        ) : (
          <div className="d-flex flex-column gap-3">
            <HeaderCard
              icon={GraduationCap}
              title={batch.name}
              subtitle={
                year
                  ? tr("Graduation batch · {{year}}", { year: `${year.name}${year.year_start ? ` (${year.year_start} – ${year.year_end})` : ""}` })
                  : tr("Graduation batch")
              }
              badge={<Badge status={batch.ceremony_status ?? APP_STATUS.NOT_SCHEDULED} context={BADGE_CONTEXT.GRADUATION_CEREMONY} />}
              facts={[
                { label: tr("Graduates"), value: count(total) },
                { label: tr("Eligible"), value: count(eligible) },
                { label: tr("Alumni"), value: count(alumni) },
              ]}
            />

            <Section title={tr("Ceremony")}>
              <Card padded>
                <InfoLine icon={CalendarRange} label={tr("Graduation dates")}>
                  <span className={batch.graduation_start_date ? "" : "text-iron-500"}>{dates}</span>
                </InfoLine>
                <InfoLine icon={MapPin} label={tr("Location")}>
                  <span className={batch.location ? "" : "text-iron-500"}>{batch.location || tr("Not set")}</span>
                </InfoLine>
              </Card>
            </Section>

            <Section title={tr("Description")}>
              <Card padded>
                {hasText(batch.description) ? (
                  <RichTextContent content={batch.description} />
                ) : (
                  <span className="text-iron-500"><T>No description was added for this batch.</T></span>
                )}
              </Card>
            </Section>

            <Section title={tr("Progress")}>
              <Card>
                <SplitBar title={tr("Graduation Status")} parts={status} total={total} emptyText={tr("None yet")} />
                <SplitBar title={tr("Eligibility")} parts={eligibility} total={total} emptyText={tr("None yet")} />
                <SplitBar title={tr("Clearance")} parts={clearance} total={total} emptyText={tr("None yet")} last />
              </Card>
            </Section>

            <Section
              title={tr("Graduates By Specialty")}
              aside={specialties.length > 0 && <span className="font-size-xs text-iron-500">{specialties.length}</span>}
            >
              {specialties.length ? (
                <Card>
                  {specialties.map((specialty, index) => (
                    <ShareRow
                      key={specialty.specialty_id}
                      label={specialty.specialty_name ?? tr("Unknown specialty")}
                      hint={specialty.level_name}
                      count={Number(specialty.graduates ?? 0)}
                      total={total}
                      last={index === specialties.length - 1}
                    />
                  ))}
                </Card>
              ) : (
                <EmptyLine><T>No graduates are in this batch yet.</T></EmptyLine>
              )}
            </Section>

            <Section title={tr("History")}>
              <Card padded>
                <Row label={tr("Created")}>{when(batch.created_at)}</Row>
                <Row label={tr("Last updated")}>{when(batch.updated_at)}</Row>
              </Card>
            </Section>
          </div>
        )}
      </div>
      <CloseFooter onClose={handleClose} />
    </>
  );
}
export default GraduationBatchDetails;
