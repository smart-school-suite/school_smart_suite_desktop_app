import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { DayList, DayRow } from "../../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { dayCells, dayFit, formatLimits, isValidLimit } from "./dailyClassLimits";
import T from "../../../../../i18n/T";

const CELL_LABEL = {
  least: "Class",
  upto: "Class if needed",
  free: "Left free",
  short: "No period for this class",
  unset: "Period",
};

/**
 * One day drawn as its periods: solid up to the fewest classes, light up to
 * the most, dashed where the day is kept free. So the limits read at a
 * glance, without the text that used to explain them.
 */
export function PeriodCells({ periods, min_periods, max_periods, label }) {
  const cells = dayCells({ periods, min_periods, max_periods });
  return (
    <span className="cw-cells" role="img" aria-label={label}>
      {cells.map((state, index) => (
        <span key={index} className={`cw-cell is-${state}`} title={`Period ${index + 1}: ${CELL_LABEL[state]}`} />
      ))}
    </span>
  );
}

/** The key to a preview, with the numbers in it; `short` adds the missing-period cell. */
export function CellLegend({ min, max, short = false }) {
  const items = [
    ["least", Number.isInteger(min) ? `At least ${min}` : "At least"],
    ["upto", Number.isInteger(max) ? `Up to ${max}` : "Up to"],
    ["free", "Left free"],
    ...(short ? [["short", "No period"]] : []),
  ];
  return (
    <span className="cw-legend">
      {items.map(([state, text]) => (
        <span key={state} className="cw-legend__item">
          <span className={`cw-cell is-${state}`} aria-hidden="true" />
          {text}
        </span>
      ))}
    </span>
  );
}

/** Whether any day has fewer periods than its fewest classes. */
export const anyShort = (rows) => rows.some((row) => dayFit(row).short > 0);

/** What a day's limits do to it, in two words. */
export function FitTag({ row }) {
  if (!isValidLimit(row)) return <Badge variant={BADGE_VARIANT.NEUTRAL}><T>Not set</T></Badge>;
  const { short, free } = dayFit(row);
  if (short) return <Badge variant={BADGE_VARIANT.DANGER}>{short} short</Badge>;
  if (free) return <span className="cw-muted font-size-xs">{free} free</span>;
  return null;
}

/** Every school day as a row of period cells. `rows` is [{ day, periods, min_periods, max_periods, isCustom }]. */
export function WeekPreview({ rows }) {
  return (
    <DayList>
      {rows.map((row) => (
        <DayRow
          key={row.day}
          day={row.day}
          badge={
            <>
              <FitTag row={row} />
              {row.isCustom && <Badge variant={BADGE_VARIANT.PRIMARY}><T>Own</T></Badge>}
            </>
          }
        >
          <span className="d-flex flex-row align-items-center gap-2 flex-wrap">
            <PeriodCells {...row} label={`${row.periods} periods, ${formatLimits(row)}`} />
            <span className="cw-muted font-size-xs text-nowrap">{isValidLimit(row) ? formatLimits(row) : ""}</span>
          </span>
        </DayRow>
      ))}
    </DayList>
  );
}
