import { BADGE_CONTEXT, Badge } from "@/components/Renderer/badges";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetPromotionRunDetails } from "../../hooks/promotionRun/useGetPromotionRunDetails";
import { formatDate, formatNumber } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
const count = (value) => formatNumber(Number(value ?? 0));
const dateOr = (value, fallback) => (value ? formatDate(value) : fallback);
const day = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "-";

/**
 * The rows shown for a run; each is a label and its value. A graduation
 * class's students graduate instead of being promoted, so a run shows the
 * one of the two counts that can happen.
 */
function detailRows(run) {
  const graduationClass = Boolean(run.graduation_class);
  return [
    { label: tr("Specialty Name"), value: run.specialty ?? "-" },
    { label: tr("Department Name"), value: run.department ?? "-" },
    { label: tr("Level Name"), value: run.level_name ?? "-" },
    { label: tr("Level Number"), value: run.level ?? "-" },
    {
      label: tr("Graduation Class"),
      value: (
        <span className="d-flex flex-column align-items-start gap-1">
          <Badge status={graduationClass} context={BADGE_CONTEXT.GRADUATION_CLASS} />
          <span className="text-iron-500 font-size-xs">
            {graduationClass ? tr("Students who pass graduate.") : tr("Students who pass move up a level.")}
          </span>
        </span>
      ),
    },
    { label: tr("Academic Year"), value: run.academic_year ?? "-" },
    { label: tr("Academic Year Dates"), value: `${day(run.ac_start_date)} - ${day(run.ac_end_date)}` },
    { label: tr("Status"), value: <Badge status={run.status} /> },
    { label: tr("Students Evaluated"), value: `${count(run.processed_students)} of ${count(run.total_students)}` },
    graduationClass
      ? { label: tr("Graduated"), value: count(run.graduated_count) }
      : { label: tr("Promoted"), value: count(run.promoted_count) },
    { label: tr("Retained"), value: count(run.repeated_count) },
    { label: tr("Needs Review"), value: count(run.review_count) },
    { label: tr("Excluded"), value: count(run.excluded_count) },
    { label: tr("Failed"), value: count(run.failed_count) },
    { label: tr("Initiated By"), value: run.initiated_by ?? tr("Not triggered yet") },
    { label: run.status === "scheduled" ? tr("Scheduled For") : tr("Started At"), value: dateOr(run.started_at, tr("Not started")) },
    { label: tr("Completed At"), value: dateOr(run.completed_at, tr("Not completed")) },
    { label: tr("Updated At"), value: formatDate(run.updated_at) },
    { label: tr("Created At"), value: formatDate(run.created_at) },
  ];
}

function PromotionDetails({ drawerData, handleClose }) {
  const { data, isLoading, error } = useGetPromotionRunDetails(drawerData?.id);
  const run = data?.data;

  return (
    <div className="font-size-sm d-flex flex-column gap-4 pt-2" style={{ flex: 1, minHeight: 0 }}>
      {isLoading ? (
        <div className="d-flex flex-column gap-4 ps-2">
          {[...Array(8)].map((_, index) => (
            <div className="d-flex gap-1 flex-column" key={index}>
              <RectangleSkeleton height="1dvh" width="15%" />
              <RectangleSkeleton height="1dvh" width="100%" />
            </div>
          ))}
        </div>
      ) : error ? (
        <NotFoundError
          title={translateServer(error?.response?.data?.errors?.title)}
          description={translateServer(error?.response?.data?.errors?.description)}
        />
      ) : (
        run && (
          <>
            <div className="drawer-content px-2">
              {detailRows(run).map((row, index) => (
                <div key={row.label}>
                  {index > 0 && <hr />}
                  <div className="d-flex align-items-center justify-content-between my-1 w-100">
                    <div className="py-2 d-flex flex-column align-items-start gap-1">
                      <span className="text-iron-500">{row.label}</span>
                      <span>{row.value}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
                <div className="d-flex flex-row align-items-center justify-content-between py-3 px-2">
                  <Button variant="ghost" onClick={() => handleClose?.()}>
                    <T>Close</T>
                  </Button>
                </div>
              </div>
            </div>
          </>
        )
      )}
    </div>
  );
}
export default PromotionDetails;
