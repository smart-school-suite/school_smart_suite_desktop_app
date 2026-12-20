import { formatLimit, usageStatus } from "../../utils/subscription/planDisplay";
import { PANEL, StatusLabel } from "./BillingParts";
import { MeterRow } from "./UsageMeter";
import { tr } from "../../i18n/T";

const TH = "px-2 py-2 bg-iron-100 border-bottom font-size-xs fw-medium text-iron-500 text-nowrap";
const TD = "px-2 py-2 border-bottom align-middle font-size-sm";

/**
 * Every feature's usage against its limit, one row each, busiest first.
 *
 *   <UsageTable usage={insights.usage} nextPlanFor={(row) => ({ name, value, unlimited })} />
 */
export default function UsageTable({ usage = [], nextPlanFor }) {
  return (
    <div className={`${PANEL} overflow-auto scroll-bar-sm`}>
      <table className="w-100" style={{ minWidth: "46rem", borderCollapse: "separate", borderSpacing: 0 }}>
        <caption className="visually-hidden">Usage and limits by feature</caption>
        <thead className="bg-transparent">
          <tr>
            <th scope="col" className={TH} style={{ width: "26%" }}>Feature</th>
            <th scope="col" className={TH}>Used</th>
            <th scope="col" className={TH} style={{ width: "22%" }}>Usage</th>
            <th scope="col" className={TH}>Remaining</th>
            <th scope="col" className={TH}>Status</th>
            <th scope="col" className={`${TH} text-end`}>Room to grow</th>
          </tr>
        </thead>
        <tbody>
          {usage.map((row, index) => (
            <UsageRow key={row.key} row={row} nextPlan={nextPlanFor?.(row)} last={index === usage.length - 1} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsageRow({ row, nextPlan, last }) {
  const isBoolean = row.limit_type === "boolean";
  const status = usageStatus(row.status);
  const atRisk = ["warning", "critical", "exceeded"].includes(row.status);
  const td = `${TD} ${last ? "border-0" : ""}`;
  const none = <span className="text-iron-400">—</span>;

  return (
    <tr className="hover-bg-primary-50 transition-all">
      <th scope="row" className={`${td} fw-normal`}>
        <div className="d-flex flex-column" style={{ minWidth: 0, maxWidth: "18rem" }}>
          <span className="fw-medium text-iron-800 text-truncate" title={row.name}>{row.name}</span>
          {row.description && <span className="font-size-xs text-iron-500 text-truncate" title={row.description}>{row.description}</span>}
        </div>
      </th>
      <td className={`${td} text-nowrap`}>
        {isBoolean ? none : (
          <>
            <span className="fw-medium text-iron-800">{formatLimit({ value: row.used })}</span>
            <span className="text-iron-500"> / {row.unlimited ? "No limit" : formatLimit({ value: row.limit })}</span>
          </>
        )}
      </td>
      <td className={td}>
        {isBoolean ? (
          <span className="text-iron-500">{row.enabled ? "Included in your plan" : "Not in your plan"}</span>
        ) : (
          <MeterRow percent={row.unlimited ? 0 : row.percent} status={row.unlimited ? "unlimited" : row.status} label={tr("{{name}} usage", { name: row.name })} />
        )}
      </td>
      <td className={`${td} text-iron-700`}>
        {isBoolean ? none : row.unlimited ? "Unlimited" : formatLimit({ value: row.remaining })}
      </td>
      <td className={td}>
        <StatusLabel tone={status.tone}>{status.label}</StatusLabel>
      </td>
      <td className={`${td} text-end`}>
        {atRisk && nextPlan ? (
          <span className="font-size-xs text-iron-500 text-nowrap">
            <strong className="fw-semibold text-iron-800">
              {nextPlan.unlimited ? "Unlimited" : formatLimit({ value: nextPlan.value })}
            </strong>{" "}
            on {nextPlan.name}
          </span>
        ) : none}
      </td>
    </tr>
  );
}
