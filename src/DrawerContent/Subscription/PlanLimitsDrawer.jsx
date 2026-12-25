import { ArrowDown, Check, Minus, TrendingUp } from "lucide-react";
import { formatLimit, formatMoney } from "../../utils/subscription/planDisplay";
import { tr } from "../../i18n/T";

const changeLook = (baseline, monochrome) => ({
  up: { icon: TrendingUp, className: monochrome ? "text-iron-800" : "text-primary-600", label: tr("More than {{baseline}}", { baseline }) },
  same: { icon: Check, className: monochrome ? "text-iron-500" : "text-fern-500", label: tr("Same as {{baseline}}", { baseline }) },
  down: { icon: ArrowDown, className: "text-iron-400", label: tr("Less than {{baseline}}", { baseline }) },
  included: { icon: Check, className: monochrome ? "text-iron-600" : "text-fern-500", label: tr("Included") },
});

/**
 * Drawer with every limit of one plan, compared with a baseline plan.
 *
 *   <DrawerTrigger drawerChildren={PlanLimitsDrawer} title={tr("Growth Plan limits")}
 *     drawerData={{ plan, baseline: "your plan", monochrome: true }} />
 *
 * `baseline` names what the plan is compared with (default "your plan");
 * `monochrome` keeps it to the Iron greys (Settings → Subscription & Billing).
 */
export default function PlanLimitsDrawer({ drawerData }) {
  const { plan, baseline = "your plan", monochrome = false } = drawerData ?? {};
  const CHANGE = changeLook(baseline, monochrome);
  const features = plan?.features ?? [];

  return (
    <div className="drawer-content d-flex flex-column gap-3 px-2 py-2 font-size-sm text-iron-800">
      <div className="d-flex flex-column gap-1 p-2 rounded-3 bg-iron-50 border">
        <span className="fw-semibold text-nowrap" style={{ fontSize: "1.25rem", letterSpacing: "-0.02em" }}>
          {formatMoney(plan?.price)}
          <span className="font-size-xs fw-normal text-iron-500 ms-1" style={{ letterSpacing: 0 }}>{plan?.currency} / year</span>
        </span>
        {plan?.description && <p className="m-0 text-iron-600" style={{ lineHeight: 1.6 }}>{plan.description}</p>}
      </div>

      <span className="font-size-xs fw-medium text-iron-500">
        {features.length} {features.length === 1 ? "limit" : "limits"}
      </span>
      <ul className="list-unstyled m-0 d-flex flex-column">
        {features.map((feature, index) => {
          const available = feature.limit_type === "boolean" ? feature.value : true;
          const change = CHANGE[feature.change ?? (available ? "included" : "")];
          const ChangeIcon = change?.icon ?? Minus;
          return (
            <li
              key={feature.key}
              className={`d-flex flex-row align-items-center gap-3 py-2 ${index < features.length - 1 ? "border-bottom" : ""}`}
            >
              <ChangeIcon size={14} className={`flex-shrink-0 ${change?.className ?? "text-iron-300"}`} aria-label={change?.label} />
              <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
                <span className="fw-medium">{feature.name}</span>
                {feature.description && <span className="font-size-xs text-iron-500">{feature.description}</span>}
              </div>
              <div className="d-flex flex-column align-items-end flex-shrink-0">
                <span className="fw-semibold">{formatLimit(feature)}</span>
                {feature.change === "up" && feature.multiplier > 1 && (
                  <span className={`font-size-xs ${monochrome ? "text-iron-500" : "text-primary-600"}`}>
                    {feature.multiplier}× {baseline}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
