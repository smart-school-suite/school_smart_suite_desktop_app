import { Ellipsis } from "lucide-react";
import Popover from "../../Popover/Popover";

/**
 * The "⋯" menu in a chart card's header.
 *
 *   <ChartMenu items={[{ label: "Refresh", icon: RefreshCw, onSelect: refetch }]} />
 *
 * Items: { label, icon?, onSelect, disabled?, danger? }. Picking an item
 * closes the menu. A `null`/`false` item is skipped, so items can be
 * conditional: [canExport && { label: "Export", … }].
 */
export default function ChartMenu({ items = [], ariaLabel = "Chart options", placement = "bottom-end" }) {
  const visible = items.filter(Boolean);
  if (visible.length === 0) return null;
  return (
    <Popover
      trigger={<Ellipsis size={18} aria-hidden="true" />}
      triggerClassName="sss-chart-card__icon-button"
      ariaLabel={ariaLabel}
      placement={placement}
    >
      {({ close }) => (
        <div className="sss-chart-menu" role="menu">
          {visible.map(({ label, icon: Icon, onSelect, disabled, danger }) => (
            <button
              key={label}
              type="button"
              role="menuitem"
              disabled={disabled}
              className={`sss-chart-menu__item ${danger ? "sss-chart-menu__item--danger" : ""}`}
              onClick={() => {
                close();
                onSelect?.();
              }}
            >
              {Icon && <Icon size={15} aria-hidden="true" />}
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
    </Popover>
  );
}
