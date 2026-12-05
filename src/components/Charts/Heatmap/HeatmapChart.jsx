import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useControllableState } from "../../../hooks/common/useControllableState";
import { readableTextColor } from "../core/color";
import { formatChartNumber } from "../core/format";
import { resolvePalette } from "../core/palettes";
import { buildGrid, createScale, normalizeAxis, valueDomain } from "./heatmapModel";

const NAV_KEYS = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Home", "End", "PageUp", "PageDown"];

/**
 * Grid of cells coloured by value: activity by weekday × month, attendance
 * by class × week, marks by student × subject…
 *
 *   <HeatmapChart
 *     rows={["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]}
 *     columns={["Jan", "Feb", … "Dec"]}
 *     data={matrix}                      // data[row][column], or [{ row, column, value }]
 *     valueLabel={(v) => (v === 1 ? "contribution" : "contributions")}
 *   />
 *
 * Data:      rows, columns, data, min, max
 * Colour:    colors (ramp name or hex stops, light → dark), levels, thresholds
 * Layout:    cellHeight / cellAspectRatio, cellGap, cellRadius, columnLabelPosition,
 *            rowLabelEvery, columnLabelEvery, showValues
 * Legend:    legend, legendLabels
 * Behaviour: selected / defaultSelected / onSelect, onCellClick, tooltip, showShare, loading, animate
 *
 * Hover or focus a cell for its tooltip (its row and column labels light
 * up); hover a legend step to pick out the cells in it. The grid is one tab
 * stop: arrow keys move between cells, Home/End jump within a row,
 * PageUp/PageDown to the first/last row, Enter or Space selects.
 *
 * Full prop reference: src/components/Charts/README.md.
 */
export default function HeatmapChart({
  rows: rowsProp,
  columns: columnsProp,
  data,
  min,
  max,

  colors = "blues",
  levels = 5,
  thresholds,

  cellHeight,
  cellAspectRatio = 0.8,
  cellGap = 4,
  cellRadius = 5,
  columnLabelPosition = "bottom",
  rowLabelEvery = 1,
  columnLabelEvery = 1,
  showValues = false,

  legend = true,
  legendLabels = ["Less", "More"],

  formatValue,
  valueLabel,
  tooltip = true,
  showShare = true,

  selected: selectedProp,
  defaultSelected = null,
  onSelect,
  onCellClick,

  loading = false,
  animate = true,
  className = "",
  style,
  ariaLabel = "Heatmap",
}) {
  const rows = useMemo(() => normalizeAxis(rowsProp), [rowsProp]);
  const columns = useMemo(() => normalizeAxis(columnsProp), [columnsProp]);
  const grid = useMemo(() => buildGrid({ rows, columns, data }), [rows, columns, data]);
  const domain = useMemo(() => valueDomain(grid, { min, max }), [grid, min, max]);
  const stops = useMemo(() => resolvePalette(colors), [colors]);
  const scale = useMemo(
    () => createScale({ min: domain.min, max: domain.max, levels, thresholds, stops }),
    [domain.min, domain.max, levels, thresholds, stops]
  );

  const format = useCallback((v) => (formatValue ? formatValue(v) : formatChartNumber(v, 2)), [formatValue]);
  const unit = (v) => (typeof valueLabel === "function" ? valueLabel(v) : valueLabel ?? "");
  const describe = (v) => (v === null ? "No data" : `${format(v)}${unit(v) ? ` ${unit(v)}` : ""}`);

  const [selected, setSelected] = useControllableState({ value: selectedProp, defaultValue: defaultSelected, onChange: onSelect });
  const isSelected = (cell) => selected && selected.row === cell.row.key && selected.column === cell.column.key;
  const interactive = Boolean(onSelect || onCellClick || selectedProp !== undefined);

  const [hover, setHover] = useState(null); // { r, c, x, y, below } from the pointer
  const [active, setActive] = useState({ r: 0, c: 0 }); // keyboard position (roving tabindex)
  const [keyboard, setKeyboard] = useState(false); // focus came from the keyboard: show its tooltip
  const [legendLevel, setLegendLevel] = useState(null);
  const stageRef = useRef(null);
  const cellRefs = useRef(new Map());

  // Tooltip anchor: the top centre of a cell, relative to the plot.
  const anchorOf = (r, c) => {
    const el = cellRefs.current.get(`${r}:${c}`);
    const plot = stageRef.current;
    if (!el || !plot) return null;
    const cell = el.getBoundingClientRect();
    const box = plot.getBoundingClientRect();
    const x = cell.left - box.left + cell.width / 2;
    const top = cell.top - box.top;
    // Flip below the cell when there is no room above it.
    const below = top < 64;
    return { x, y: below ? top + cell.height : top, below, across: x / box.width };
  };

  // Keep the keyboard position inside the grid when rows/columns change.
  useEffect(() => {
    setActive((a) => ({ r: Math.min(a.r, Math.max(0, rows.length - 1)), c: Math.min(a.c, Math.max(0, columns.length - 1)) }));
  }, [rows.length, columns.length]);

  const focusCell = (r, c) => {
    setActive({ r, c });
    cellRefs.current.get(`${r}:${c}`)?.focus({ preventScroll: true });
  };

  const choose = (cell) => {
    onCellClick?.(cell);
    if (onSelect || selectedProp !== undefined) {
      setSelected(isSelected(cell) ? null : { row: cell.row.key, column: cell.column.key });
    }
  };

  const handleKeyDown = (event) => {
    if (loading) return;
    const { r, c } = active;
    const lastR = rows.length - 1;
    const lastC = columns.length - 1;
    if (NAV_KEYS.includes(event.key)) {
      event.preventDefault();
      setKeyboard(true);
      setHover(null);
      const next = {
        ArrowUp: [Math.max(0, r - 1), c],
        ArrowDown: [Math.min(lastR, r + 1), c],
        ArrowLeft: [r, Math.max(0, c - 1)],
        ArrowRight: [r, Math.min(lastC, c + 1)],
        Home: [r, 0],
        End: [r, lastC],
        PageUp: [0, c],
        PageDown: [lastR, c],
      }[event.key];
      focusCell(...next);
    } else if ((event.key === "Enter" || event.key === " ") && interactive) {
      event.preventDefault();
      choose(grid[r][c]);
    } else if (event.key === "Escape" && selected && (onSelect || selectedProp !== undefined)) {
      setSelected(null);
    }
  };

  // ---- tooltip ------------------------------------------------------------------
  const target = hover ?? (keyboard ? { ...active, ...(anchorOf(active.r, active.c) ?? {}) } : null);
  let tooltipNode = null;
  if (tooltip && target && target.x !== undefined && !loading) {
    const cell = grid[target.r]?.[target.c];
    if (cell) {
      const color = cell.value === null ? null : scale.colorOf(cell.value);
      const share = showShare && cell.value !== null && domain.total > 0 ? Math.round((cell.value / domain.total) * 1000) / 10 : null;
      const content =
        typeof tooltip === "function" ? (
          tooltip({ ...cell, color, share, format, describe })
        ) : (
          <>
            <span className="sss-chart-tooltip__muted">
              {cell.row.label} · {cell.column.label}
            </span>
            <span className="sss-chart-tooltip__title">
              {color && <span className="sss-chart-tooltip__dot" style={{ background: color }} />}
              {describe(cell.value)}
            </span>
            {share !== null && <span className="sss-chart-tooltip__muted">{share}% of the total</span>}
          </>
        );
      const lean = target.across < 0.2 ? "start" : target.across > 0.8 ? "end" : "center";
      tooltipNode = (
        <div
          className={`sss-chart-tooltip sss-chart-tooltip--${lean} ${target.below ? "sss-chart-tooltip--below" : ""}`}
          role="tooltip"
          style={{ left: target.x, top: target.y }}
        >
          {content}
        </div>
      );
    }
  }

  // ---- layout -------------------------------------------------------------------
  const hasRowLabels = rows.some((r) => r.label !== undefined && r.label !== "");
  const lit = hover ?? (keyboard ? active : null);
  const gridStyle = {
    gridTemplateColumns: `${hasRowLabels ? "max-content " : ""}repeat(${columns.length}, minmax(0, 1fr))`,
    gap: cellGap,
  };
  const cellBox = cellHeight !== undefined ? { height: cellHeight } : { aspectRatio: cellAspectRatio };

  const columnLabels = (
    <div role="row" className="sss-heatmap__row">
      {hasRowLabels && <span className="sss-heatmap__corner" aria-hidden="true" />}
      {columns.map((col) => (
        <span
          key={col.key}
          role="columnheader"
          className={`sss-heatmap__col-label ${lit?.c === col.index ? "sss-heatmap__label--active" : ""}`}
          aria-label={String(col.label)}
        >
          {col.index % columnLabelEvery === 0 ? col.label : ""}
        </span>
      ))}
    </div>
  );

  return (
    <div className={`sss-heatmap ${animate ? "sss-heatmap--animate" : ""} ${loading ? "sss-heatmap--loading" : ""} ${className}`} style={style}>
      <div ref={stageRef} className="sss-heatmap__stage">
      <div
        className="sss-heatmap__plot"
        role="grid"
        aria-label={ariaLabel}
        aria-busy={loading || undefined}
        aria-rowcount={rows.length + 1}
        aria-colcount={columns.length + (hasRowLabels ? 1 : 0)}
        style={gridStyle}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => setHover(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setKeyboard(false);
        }}
      >
        {columnLabelPosition === "top" && columnLabels}
        {grid.map((rowCells, r) => (
          <div role="row" key={rows[r].key} className="sss-heatmap__row">
            {hasRowLabels && (
              <span role="rowheader" className={`sss-heatmap__row-label ${lit?.r === r ? "sss-heatmap__label--active" : ""}`}>
                {r % rowLabelEvery === 0 ? rows[r].label : ""}
              </span>
            )}
            {rowCells.map((cell, c) => {
              const empty = cell.value === null;
              const background = empty || loading ? undefined : scale.colorOf(cell.value);
              const level = empty ? null : scale.levelOf(cell.value);
              const dimmed = legendLevel !== null && level !== legendLevel;
              const isActive = active.r === r && active.c === c;
              const classes = [
                "sss-heatmap__cell",
                (empty || loading) && "sss-heatmap__cell--empty",
                loading && "sss-heatmap__cell--loading",
                dimmed && "sss-heatmap__cell--dimmed",
                lit?.r === r && lit?.c === c && "sss-heatmap__cell--hovered",
                isSelected(cell) && "sss-heatmap__cell--selected",
                interactive && "sss-heatmap__cell--clickable",
              ]
                .filter(Boolean)
                .join(" ");
              return (
                <div
                  key={cell.column.key}
                  ref={(el) => (el ? cellRefs.current.set(`${r}:${c}`, el) : cellRefs.current.delete(`${r}:${c}`))}
                  role="gridcell"
                  tabIndex={isActive && !loading ? 0 : -1}
                  aria-selected={interactive ? Boolean(isSelected(cell)) : undefined}
                  aria-label={loading ? undefined : `${cell.row.label}, ${cell.column.label}: ${describe(cell.value)}`}
                  className={classes}
                  style={{
                    ...cellBox,
                    borderRadius: cellRadius,
                    background,
                    color: showValues && background ? readableTextColor(background) : undefined,
                    animationDelay: animate ? `${Math.min(600, (r + c) * 22)}ms` : undefined,
                  }}
                  onPointerEnter={(event) => {
                    if (loading || event.pointerType === "touch") return;
                    setKeyboard(false);
                    setHover({ r, c, ...anchorOf(r, c) });
                  }}
                  onPointerDown={() => setActive({ r, c })}
                  onClick={interactive && !loading ? () => choose(cell) : undefined}
                >
                  {showValues && !empty && !loading && <span className="sss-heatmap__value">{format(cell.value)}</span>}
                </div>
              );
            })}
          </div>
        ))}
        {columnLabelPosition !== "top" && columnLabels}
      </div>
      {tooltipNode}
      </div>

      {legend && !loading && (
        <div className="sss-heatmap__legend">
          {legendLabels?.[0] && <span>{legendLabels[0]}</span>}
          {scale.continuous ? (
            <span
              className="sss-heatmap__legend-ramp"
              style={{ background: `linear-gradient(90deg, ${stops.join(", ")})` }}
              title={`${format(domain.min)} – ${format(domain.max)}`}
            />
          ) : (
            scale.legend.map((step) => (
              <button
                key={step.level}
                type="button"
                className={`sss-heatmap__legend-step ${legendLevel === step.level ? "sss-heatmap__legend-step--active" : ""}`}
                style={{ background: step.color, borderRadius: Math.min(cellRadius, 5) }}
                aria-label={`${format(step.from)} to ${format(step.to)}${unit(step.to) ? ` ${unit(step.to)}` : ""}: highlight these cells`}
                title={`${format(step.from)} – ${format(step.to)}`}
                onPointerEnter={() => setLegendLevel(step.level)}
                onPointerLeave={() => setLegendLevel(null)}
                onFocus={() => setLegendLevel(step.level)}
                onBlur={() => setLegendLevel(null)}
              />
            ))
          )}
          {legendLabels?.[1] && <span>{legendLabels[1]}</span>}
        </div>
      )}
    </div>
  );
}
