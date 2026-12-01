import { formatLimit, usageStatus } from "../../utils/subscription/planDisplay";
import { MeterRow } from "./UsageMeter";

/**
 * Every feature's usage against its limit, one row each, busiest first.
 *
 *   <UsageTable usage={insights.usage} nextPlanFor={(row) => ({ name, value, unlimited })} />
 */
export default function UsageTable({ usage = [], nextPlanFor }) {
  return (
    <div className="bl-panel bl-table-wrap scroll-bar-sm">
      <table className="bl-table">
        <caption className="visually-hidden">Usage and limits by feature</caption>
        <thead>
          <tr>
            <th scope="col" style={{ width: "26%" }}>Feature</th>
            <th scope="col">Used</th>
            <th scope="col" style={{ width: "22%" }}>Usage</th>
            <th scope="col">Remaining</th>
            <th scope="col">Status</th>
            <th scope="col" className="bl-table__end">Room to grow</th>
          </tr>
        </thead>
        <tbody>
          {usage.map((row) => (
            <UsageRow key={row.key} row={row} nextPlan={nextPlanFor?.(row)} />
          ))}
        </tbody>
      </table>
    </div>
  );
}

function UsageRow({ row, nextPlan }) {
  const isBoolean = row.limit_type === "boolean";
  const status = usageStatus(row.status);
  const atRisk = ["warning", "critical", "exceeded"].includes(row.status);

  return (
    <tr>
      <th scope="row" className="fw-normal">
        <div className="d-flex flex-column" style={{ minWidth: 0, maxWidth: "18rem" }}>
          <span className="fw-medium text-truncate" style={{ color: "var(--iron-800)" }} title={row.name}>{row.name}</span>
          {row.description && <span className="bl-meta text-truncate" title={row.description}>{row.description}</span>}
        </div>
      </th>
      <td className="bl-num">
        {isBoolean ? (
          <span className="bl-muted">—</span>
        ) : (
          <>
            <span className="fw-medium" style={{ color: "var(--iron-800)" }}>{formatLimit({ value: row.used })}</span>
            <span className="bl-muted"> / {row.unlimited ? "No limit" : formatLimit({ value: row.limit })}</span>
          </>
        )}
      </td>
      <td>
        {isBoolean ? (
          <span className="bl-muted">{row.enabled ? "Included in your plan" : "Not in your plan"}</span>
        ) : (
          <MeterRow percent={row.unlimited ? 0 : row.percent} status={row.unlimited ? "unlimited" : row.status} label={`${row.name} usage`} />
        )}
      </td>
      <td className="bl-num">
        {isBoolean ? <span className="bl-muted">—</span> : row.unlimited ? "Unlimited" : formatLimit({ value: row.remaining })}
      </td>
      <td>
        <span className={`bl-status ${status.tone === "default" ? "" : `bl-status--${status.tone}`}`}>{status.label}</span>
      </td>
      <td className="bl-table__end">
        {atRisk && nextPlan ? (
          <span className="bl-meta bl-num" style={{ whiteSpace: "nowrap" }}>
            <strong className="fw-semibold" style={{ color: "var(--iron-800)" }}>
              {nextPlan.unlimited ? "Unlimited" : formatLimit({ value: nextPlan.value })}
            </strong>{" "}
            on {nextPlan.name}
          </span>
        ) : (
          <span className="bl-muted">—</span>
        )}
      </td>
    </tr>
  );
}
