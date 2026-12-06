# Charts

Custom, dependency-free chart components for the desktop app (plain SVG +
React). Import everything from the folder root:

```jsx
import { GaugeChart, GaugeCard, ChartCard, TrendBadge } from "@/components/Charts";
```

## Layout

```
Charts/
├── index.js          public exports — import from here only
├── core/             shared by every chart type
│   ├── ChartCard     card frame: title, ⋯ menu, footer, error / empty states
│   ├── ChartMenu     the ⋯ menu (built on components/Popover)
│   ├── ChartLegend   series toggles (line or square swatch) for cartesian charts
│   ├── TrendBadge    "↗ 25%" pill, coloured by whether the change is good news
│   ├── palettes.js   named colour ramps (mint, primary, health, risk…)
│   ├── color.js      hex helpers, gradient sampling (colorAt)
│   ├── geometry.js   polar maths, rounded ring sectors, tight bounds
│   ├── scale.js      nice ticks, linear scales, axis label thinning
│   └── format.js     number formatting, compact axis numbers (compactFormatter for money), valueFormatter
├── Gauge/
│   ├── GaugeChart    the chart
│   ├── GaugeCard     GaugeChart inside a ChartCard with a summary line
│   ├── GoalGauge     thin open arc with a knob: progress towards a goal
│   ├── ScoreGauge    fine tick marks around a tinted dial: a score out of a maximum
│   └── gaugeModel.js pure maths (value ↔ angle, segments, bands)
├── Line/
│   ├── LineChart       smooth multi-series lines with gradient areas
│   ├── MetricLineChart one KPI with a stem, ring dot and floating card
│   └── lineModel.js    monotone curve paths, gaps
├── Bar/
│   ├── BarChart          the engine: grouped / stacked bars or a stepped histogram
│   ├── DivergingBarChart gains and losses around zero, clustered (weeks under months)
│   ├── StepBarChart      touching columns under one area, average pill line
│   ├── HighlightBarChart neutral bars, one in colour with its value, average pill line
│   ├── PillBarChart      many slim fully-rounded bars (daily values)
│   ├── MetricBarChart    one KPI per period, rounded tops, floating card
│   ├── HatchedBarChart   striped grey bars, one in colour with a level line and card
│   └── barModel.js       bands, stacks, bar / step shapes
├── Donut/
│   ├── DonutChart      rounded slices with gaps, labels around the ring, live centre
│   └── donutModel.js   slices, thickness, label layout
├── Micro/              small, axis-free charts for metric cards
│   ├── Sparkline       trend line with soft area, latest dot, hover tip
│   ├── MiniBars        row of small bars, a range in colour
│   ├── MicroProgress   thin progress bar with an optional marker tick
│   └── SegmentBar      one bar split into parts (controlled active part)
└── Heatmap/
    ├── HeatmapChart    grid of cells coloured by value, with legend
    ├── CalendarHeatmap daily activity as dots: weeks × weekdays, month labels
    ├── heatmapModel.js grid building, colour scale, buildHeatmapData
    └── calendarModel.js dates → weeks × weekdays, month groups
```

Generic hooks used by the charts live in `src/hooks/common/`
(`useControllableState`, `useAnimatedNumber`, `useElementSize`,
`usePrefersReducedMotion`, `useDarkMode`). Styles are the `.sss-chart*` / `.sss-gauge*`
block at the end of `src/styles/global.css` (`.sss-line*`, `.sss-bar*`; tooltips `.sss-chart-tooltip*` / `.sss-chart-card-tip*` and the legend `.sss-chart-legend*` are shared).

### Adding a chart type

1. Create `Charts/<Type>/` with `<Type>Chart.jsx`, an optional
   `<Type>Card.jsx` (wrapping `ChartCard`), a pure `<type>Model.js` for the
   maths, and an `index.js`.
2. Re-export it from `Charts/index.js`.
3. Reuse `core/` (palettes, colour, geometry, formatting, `ChartCard`) and add
   to it anything a second chart could use.
4. Follow the gauge's contract: controlled `value`/`onChange` when the chart
   can be edited, `loading` drawn by the chart itself so the card keeps its
   shape, an ARIA role with a text version of the value, and
   `prefers-reduced-motion` respected.

## GaugeChart

One value on a scale, drawn as a segmented ring (default) or a smooth arc.
It is responsive: it fills its parent's width (cap it with `maxWidth`) and
the centre text scales with it, shrinking long values so they never touch
the ring.

```jsx
// Display only
<GaugeChart value={145} max={240} label="New students" />

// Controlled input: drag along the arc, click a point, or use the keyboard
const [passMark, setPassMark] = useState(50);
<GaugeChart value={passMark} onChange={setPassMark} valueSuffix="%" label="Pass mark" />

// Traffic-light bands with a target
<GaugeChart
  value={6.8} max={20} step={0.1} valueSuffix="%" label="Dropout rate" target={5}
  bands={[
    { from: 0, to: 5, color: "#45a245", label: "Healthy" },
    { from: 5, to: 10, color: "#f5b40b", label: "Watch" },
    { from: 10, to: 20, color: "#f04438", label: "Critical" },
  ]}
/>
```

### Props

**Value and behaviour**

| Prop | Default | |
| --- | --- | --- |
| `value` | — | Current value (controlled). Clamped to `min`…`max`. |
| `defaultValue` | `min` | Starting value when `value` is not passed (uncontrolled). |
| `onChange(value)` | — | Passing it makes the gauge an input (`role="slider"`): drag, click, ← → ↑ ↓, PageUp/PageDown (10 %), Home/End. |
| `onChangeEnd(value)` | — | Fires once a drag ends or after a key press: save here. |
| `min` / `max` / `step` | `0` / `100` / `1` | Scale and snapping. `step` also sets the decimals shown. |
| `readOnly` / `disabled` | `false` | Keep `onChange` wired but block editing / grey out. |
| `loading` | `false` | Pulsing skeleton in the gauge's own shape. |
| `animate` / `animationDuration` | `true` / `1000` | Fills up on mount and glides between values (skipped while dragging and with reduced motion). |

**Shape**

| Prop | Default | |
| --- | --- | --- |
| `variant` | `"segmented"` | `"segmented"` (pills) or `"continuous"` (smooth arc). |
| `segments` | `30` | Number of segments. |
| `segmentGap` | `0.35` | Gap as a share of a segment's width (0…0.9). |
| `segmentShape` | `"wedge"` | `"wedge"` (widens outwards, keeps even gutters) or `"bar"` (constant width, for tick-mark dials). |
| `segmentRadius` | `1` | Corner roundness: `1` = pill, `0` = square. Also rounds the continuous arc's ends. |
| `thickness` | `0.3` | Ring thickness as a share of the radius. |
| `startAngle` / `endAngle` | `-90` / `90` | Degrees, 0° = top, clockwise. `-135`/`135` gives a ¾ dial. |
| `maxWidth` | — | Caps the width (the gauge fills its parent by default). |

**Colour**

| Prop | Default | |
| --- | --- | --- |
| `colors` | `"mint"` | Palette name (`mint`, `primary`, `ocean`, `success`, `warning`, `danger`, `violet`, `health`, `risk`) or hex stops (`["#0ea7e9", "#2dd4bf"]` or `[{ offset, color }]`). |
| `colorMode` | `"gradient"` | `"gradient"`: each segment keeps its place on the ramp. `"value"`: every lit segment takes the colour of the current value (good with `health` / `risk`). |
| `bands` | — | `[{ from, to, color, label }]`. Overrides `colors`; the label shows in the tooltip and screen-reader text. |
| `trackColor` | — | Solid colour for the unlit part, or `"neutral"` for a theme-aware grey. By default it is a faint tint of each segment's own colour, which previews the scale and works on light and dark backgrounds. |
| `trackOpacity` | `0.2` | Strength of that tint. |

**Centre and extras**

| Prop | Default | |
| --- | --- | --- |
| `label` | — | Caption under the value. |
| `valuePrefix` / `valueSuffix` | — | Shown smaller beside the value (`"%"`, `"XAF"`). |
| `formatValue(v)` | grouped number, compact ≥ 100 000 | Custom formatting (used in the centre, tooltips and range labels). |
| `showValue` | `true` | Hide the number (e.g. icon-only centre). |
| `face` | `false` | Soft tinted dial behind the centre, brightening towards the ring. `true` uses the palette's first colour (the value's colour with `colorMode="value"`); or pass a hex colour. |
| `valueScale` / `labelScale` | `1` / `1` | Shrink or grow the centre text. The value is sized for the widest number the scale can show, so it keeps one size while counting up. |
| `centerContent` | — | Node, or `({ value, ratio, color, format }) => node`, replacing the whole centre. |
| `target` / `targetLabel` | — / `"Target"` | Tick on the ring with its own tooltip ("2.6% to go"). |
| `showRangeLabels` | `false` | `min` and `max` under the ends of the arc. |
| `showIndicator` / `indicatorSize` | `true` when editable / auto | Knob at the value (draggable when editable); radius in viewBox units (outer radius = 100). |
| `tooltip` | `true` | `false`, or `(info) => node` with `{ kind, from, to, value, reached, band, color, format }`. |
| `onSegmentClick(segment)` | — | Drill down from a segment (read-only gauges). |
| `ariaLabel` / `getAriaValueText(v)` | label / formatted value + band | Screen-reader text. |

## GoalGauge

Progress towards a goal (savings, fees collected against a budget, credits
earned) on a thin open arc with a knob at the current amount. It's a
`GaugeChart` design, so it has the same dragging, animation, tooltips and
accessibility, and any GaugeChart prop can still override its look.

```jsx
<GoalGauge value={1052.98} goal={1200} currency="USD" />          // "$1,052.98" / "of $1,200"
<GoalGauge value={collected} goal={budget} currency="XAF" label="collected this term" />
<GoalGauge value={amount} onChange={setAmount} goal={1200} currency="USD" />  // drag the knob
```

| Prop | Default | |
| --- | --- | --- |
| `value`, `goal`, `min` | — / — / `0` | Amount, goal (the end of the arc) and start. |
| `currency`, `locale` | — | Formats as money (`"USD"` → `$1,052.98`, `"XAF"` → `FCFA 18,450,000`) and snaps to the currency's smallest unit. A round goal drops its cents: "of $1,200". |
| `formatValue` | — | Custom formatting instead of `currency`. |
| `label` | `"of <goal>"` | Caption under the amount. |
| `reachedLabel` | `"Goal reached"` | Caption once `value >= goal` (shown in green). Amounts above the goal still show in full; the arc stays full. |

Defaults it sets on GaugeChart: `variant="continuous"`, `startAngle={-120}`,
`endAngle={120}`, `thickness={0.075}`, `colors="emerald"`,
`trackColor="neutral"`, `showIndicator`.

## ScoreGauge

A score out of a maximum on a dial of fine tick marks with a tinted face:
average marks, performance indexes, completion scores. Also a `GaugeChart`
design, so every GaugeChart prop still applies.

```jsx
<ScoreGauge value={75} />                                         // "75 / 100", 0 and 100 at the ends
<ScoreGauge value={14.5} max={20} step={0.5} label="Class average" />
<ScoreGauge value={score} colors="health" colorMode="value" />     // red → amber → green by score
<ScoreGauge value={score} onChange={setScore} />                   // drag to set
```

| Prop | Default | |
| --- | --- | --- |
| `value`, `min`, `max` | — / `0` / `100` | The score and its scale. |
| `showMax` | `true` | Prints "/ max" beside the score. |
| `formatValue` | — | Custom number formatting (also used for the max). |

Defaults it sets on GaugeChart: 50 `segments` with `segmentShape="bar"`,
`segmentGap={0.6}`, `thickness={0.17}`, `colors="cobalt"`, `face`,
`showRangeLabels`, and a tooltip that reads "88 – 90 · 13 points to go".

## GaugeCard

`GaugeChart` in a `ChartCard` with a summary line, matching the dashboard
card design. Every prop not listed here is passed to `GaugeChart`.

```jsx
<GaugeCard
  title="New Students"
  menu={[{ label: "Refresh", icon: RefreshCw, onSelect: refetch }]}
  value={145} max={240} label="Enrolled this term"
  message="Enrolment is up on last term" trend={25}
  loading={isLoading} error={error && { message: error.message }} onRetry={refetch}
/>
```

| Prop | |
| --- | --- |
| `title`, `subtitle` | Header text. |
| `menu` | `[{ label, icon?, onSelect, disabled?, danger? }]` for the ⋯ menu. |
| `actions` | Extra header controls, left of the menu. |
| `message` | Summary sentence under the gauge. |
| `trend`, `trendGoodWhen` (`"up"` \| `"down"` \| `"none"`), `trendSuffix`, `trendLabel` | The trend badge. Use `trendGoodWhen="down"` for figures where a rise is bad (dropout, absences). |
| `footer` | Replace the summary line entirely. |
| `error`, `onRetry` | `true`, a message or `{ title, message }`; shows a Retry button when `onRetry` is given. |
| `empty` | `true` or a message when there is nothing to plot. |
| `gaugeMaxWidth` | Gauge width cap inside the card (default `17rem`). |

## HeatmapChart

A grid of cells coloured by value: activity by weekday × month, attendance
by class × week, marks by student × subject. Built from HTML (CSS grid), so
labels stay crisp and every cell is reachable by keyboard and screen reader.

```jsx
import { HeatmapChart, WEEKDAYS_SHORT, MONTHS_SHORT, buildHeatmapData } from "@/components/Charts";

// A matrix aligned with rows × columns
<HeatmapChart rows={WEEKDAYS_SHORT} columns={MONTHS_SHORT} data={matrix}
  valueLabel={(v) => (v === 1 ? "contribution" : "contributions")} />

// Raw records grouped into cells
const data = buildHeatmapData(absences, {
  row: (a) => WEEKDAYS_SHORT[new Date(a.date).getDay()],
  column: (a) => MONTHS_SHORT[new Date(a.date).getMonth()],
});
<HeatmapChart rows={WEEKDAYS_SHORT} columns={MONTHS_SHORT} data={data} colors="greens" valueLabel="absences" />

// Selectable, values printed in the cells, continuous colour
<HeatmapChart rows={classes} columns={weeks} data={attendance} colors="health" levels="continuous"
  min={70} max={100} showValues showShare={false} selected={cell} onSelect={setCell} />
```

**Interaction:** hovering or focusing a cell shows its tooltip and makes its
row and column labels bold; hovering or focusing a legend step fades every
cell outside it. The grid is one tab stop: arrow keys move, Home/End jump
along the row, PageUp/PageDown to the first/last row, Enter/Space selects,
Escape clears the selection. Cells pop in on mount (diagonal wave, off with
reduced motion).

| Prop | Default | |
| --- | --- | --- |
| `rows`, `columns` | — | Axis items: plain values (`"Mon"`) or `{ key, label }`. |
| `data` | — | `data[row][column]` matrix, or `[{ row, column, value }]` matched by key. Missing / `null` values draw as empty grey cells ("No data"). |
| `min`, `max` | `min(0, data)` / data max | Colour scale domain. |
| `colors` | `"blues"` | Light → dark ramp: `blues`, `greens`, `skies`, `oranges`, `purples`, `reds`, any other palette (`health`, `risk`) or hex stops. In dark mode these six switch automatically to dim → bright versions (`CHART_PALETTES_DARK`), so low values fade into the dark card instead of glowing. |
| `darkColors` | — | Your own stops for dark mode when `colors` is a custom array. |
| `levels` | `5` | Number of equal colour steps (and legend swatches), or `"continuous"` for a smooth scale with a gradient legend. |
| `thresholds` | — | Custom step boundaries, e.g. `[1, 10, 25, 50]`. |
| `cellShape` | `"rounded"` | Or `"circle"` (dots; always square). |
| `cellHeight` / `cellAspectRatio` | — / `0.8` | Fixed cell height, otherwise width ÷ height. Cells always share the width equally. |
| `maxCellSize` | — | Caps a cell's width in px (the grid then centres instead of stretching). |
| `cellGap`, `cellRadius` | `4`, `5` | In px. |
| `columnLabelPosition` | `"bottom"` | Or `"top"`. |
| `rowLabelEvery`, `columnLabelEvery` | `1` | Show every n-th label (dense grids, e.g. 52 weeks). |
| `columnGroups` | — | `[{ label, start, span }]`: one label across several columns (months over weeks). Replaces the per-column labels. |
| `showValues` | `false` | Print values in the cells, in black or white, whichever reads better on the colour. |
| `legend`, `legendLabels` | `true`, `["Less", "More"]` | |
| `legendVariant` | `"scale"` | `"scale"`: Less ▢▢▢ More. `"ranges"`: each step labelled ("0–1", "1–2", "2–5", "5+"; the top step of custom `thresholds` is open-ended). |
| `formatValue(v)`, `valueLabel` | grouped number, — | `valueLabel` is a unit string or `(v) => string` ("1 absence" / "3 absences"). |
| `tooltip` | `true` | `false`, or `(cell) => node` with `{ row, column, value, datum, color, share, format, describe }`. |
| `showShare` | `true` | "x% of the total" line in the tooltip. Turn it off for averages and rates. |
| `selected` / `defaultSelected` / `onSelect` | — | Controlled selection: `{ row, column }` keys, or `null`. Clicking the selected cell clears it. |
| `onCellClick(cell)` | — | Drill down. |
| `loading` | `false` | Pulsing grey cells in the same grid. |
| `animate` | `true` | Entrance wave. |
| `ariaLabel` | `"Heatmap"` | Names the grid; each cell reads "Wed, Jun: 53 contributions". |
| `cellLabel(cell)` | row, column | Text naming a cell (screen readers and the tooltip's first line). |
| `emptyText` | `"No data"` | What an empty cell says. |

Cells given as `{ hidden: true }` keep their slot but draw nothing and are
skipped by the keyboard (used for calendar days outside the range).

`buildHeatmapData(records, { row, column, value? })` groups records into
`{ row, column, value }` cells (summing `value`, or counting records).
`WEEKDAYS_SHORT` and `MONTHS_SHORT` are ready-made axes.

## CalendarHeatmap

Daily activity as a calendar of dots: one column per week, one row per
weekday, month names over their weeks, and a legend that labels each
range. A `HeatmapChart` design, so every HeatmapChart prop still applies.

```jsx
<CalendarHeatmap data={activity} startDate="2026-01-01" endDate="2026-06-30" thresholds={[1, 2, 5]} />

// Raw records (each counts 1), school days only, weekday names shown
<CalendarHeatmap
  data={absences.map((a) => ({ date: a.date }))}
  days={[1, 2, 3, 4, 5]} showWeekdays colors="reds" thresholds={[1, 3, 5]}
  valueLabel={(v) => (v === 1 ? "absence" : "absences")} emptyText="No absences"
  selected={day} onSelect={setDay}
/>
```

| Prop | Default | |
| --- | --- | --- |
| `data` | — | `[{ date, value? }]`. `date` is a Date or `"yyyy-mm-dd"` (read as a local date). Values on the same day are added up; a missing value counts as 1. |
| `startDate`, `endDate` | — | The range. Days outside it are left blank. |
| `weeks` | `26` | Range length when `startDate` is not given, ending at `endDate` or the latest date in the data. |
| `weekStartsOn` | `1` | `0` = Sunday, `1` = Monday. |
| `days` | all 7 | Weekdays to show, e.g. `[1, 2, 3, 4, 5]` for a school week. |
| `showWeekdays` | `false` | Weekday names on the left (every other one when there are more than 5 rows). |
| `locale` | app locale | Month, weekday and date names. |
| `valueLabel` | "activity" / "activities" | Unit in tooltips and screen-reader text. |

Defaults it sets on HeatmapChart: `cellShape="circle"`, `maxCellSize={18}`,
`cellGap={5}`, `levels={4}`, `min={0}`, month labels on top,
`legendVariant="ranges"`, `emptyText="No activity"`, `showShare={false}`.
Tooltips and cell names read the full date: "Tue, Apr 14, 2026 · 6 activities".
`buildCalendar` (the date logic) is exported too.

## LineChart

Smooth lines for one or more series, each with a soft gradient area: marks
over the year, attendance per day, fees collected per month. Drawn at real
pixel size (it measures its container), so text and strokes stay crisp at
any width.

```jsx
import { LineChart } from "@/components/Charts";

<LineChart
  data={[{ month: "Sep", maths: 52, english: 60 }, { month: "Oct", maths: 55, english: 58 }, …]}
  xKey="month"
  series={[{ key: "maths", label: "Maths" }, { key: "english", label: "English" }]}
  yDomain={[0, 100]}
  referenceLines={[{ y: 50, label: "Pass mark", color: "#f04438" }]}
  formatValue={(v) => `${v}%`}
/>

// Two charts sharing one crosshair
const [active, setActive] = useState(null);
<LineChart … activeIndex={active} onActiveIndexChange={setActive} />
<LineChart … activeIndex={active} onActiveIndexChange={setActive} />
```

**Interaction:** hovering moves a crosshair to the nearest point; one
tooltip lists every visible series there (it sits beside the crosshair so
it never covers the points). Focus the chart and use ← → / Home / End to
read the points; a screen reader announces each one ("Dec: Maths 58%,
English 65%"), and a hidden table holds all the numbers. Legend items
toggle a series (the y-axis rescales, lines glide to their new shape) and
highlight it on hover. The last visible series can't be hidden.

**Curves:** `"monotone"` (default) is smooth but never overshoots the data,
so every peak and dip is a real value; also `"linear"` and `"step"`.
Missing values (`null`) leave a gap unless `connectNulls`.

| Prop | Default | |
| --- | --- | --- |
| `data`, `xKey` | `[]`, `"x"` | Rows of `{ [xKey]: x, [seriesKey]: value }`. x may be labels (evenly spaced), numbers or Dates (spaced by value). |
| `series` | — | `[{ key, label?, color?, area?, dashed?, curve? }]`. Colours default to `SERIES_COLORS`. |
| `height` | `240` | px. The width follows the container. |
| `curve` | `"monotone"` | `"monotone"`, `"linear"`, `"step"` (per series via `series[].curve`). |
| `area` | `true` | Gradient fill under every line (per series via `series[].area`). |
| `dots` | `"auto"` | `true` / `false`; `"auto"` shows them while there's room (≤ 30 points, ≥ 14 px apart). The hovered point always gets a dot. |
| `connectNulls` | `false` | Bridge missing values instead of leaving a gap. |
| `grid`, `showXAxis`, `showYAxis` | `true` | |
| `referenceLines` | `[]` | `[{ y, label?, color? }]`: dashed horizontal lines (pass mark, target). Kept inside the y-range. |
| `yDomain` | auto | `[min, max]`; either end may be `"auto"`. Auto ends are rounded to nice numbers. |
| `yTicks` | `5` | Roughly how many y labels. |
| `includeZero` | `true` | Start the y-axis at 0. Turn off for values in a narrow band (attendance 70–100 %). |
| `formatY`, `formatX`, `formatTooltipX`, `formatValue` | numbers / labels / dates | Axis labels, tooltip heading (Dates get the full date), tooltip and screen-reader values. |
| `legend` | when > 1 series | |
| `tooltip` | `true` | `false`, or `({ index, row, x, series, formatValue }) => node`. |
| `activeIndex` / `defaultActiveIndex` / `onActiveIndexChange` | — | The crosshair position (row index or `null`). Control it to sync charts. |
| `hiddenSeries` / `defaultHiddenSeries` / `onHiddenSeriesChange` | `[]` | Keys of hidden series. |
| `onPointClick(row, index)` | — | Click (or Enter) at the crosshair. |
| `restingIndex` | — | Point the crosshair returns to when the pointer leaves: an index, `"last"`, `"max"` or `"min"`. Without it the crosshair hides. |
| `crosshair` | `"dashed"` | `"dashed"` full-height guide, `"solid"` stem from the point down to the axis, or `"none"`. |
| `tooltipVariant` | `"side"` | `"side"` panel beside the crosshair, or `"card"`: a floating card above the point (beside it when the point is near the top). One series shows value, label and a bar (value as a share of the peak). |
| `activeDot` | `"default"` | `"ring"` gives the active point a white-ringed dot with a soft halo. |
| `loading` | `false` | Grey pulsing wave over the grid. |
| `emptyText` | "No data to show yet" | Shown when there is nothing to plot. |
| `animate` | `true` | Lines draw in, areas fade in, changes glide. |
| `ariaLabel` | `"Line chart"` | |

## MetricLineChart

One metric over time, e.g. fees collected per month. It is `LineChart` set
up for a single KPI: one smooth line with a soft area, compact y labels
(`0, 10K … 60K`), a solid stem down to the axis, a ringed dot and a
floating card with the value, its label and a bar. The card rests on a point
(the latest by default), so the chart always shows a value, and follows the
pointer or the arrow keys.

```jsx
import { MetricLineChart } from "../components/Charts";

<MetricLineChart
  data={monthly}             // [{ month: "Jan", value: 6200 }, …]
  xKey="month"
  label="Collected"
  currency="XAF"             // or formatValue={(v) => `${v}%`}
  restingIndex="last"        // index | "last" | "max" | "min"
/>
```

| Prop | Default | |
| --- | --- | --- |
| `data`, `xKey` | `[]`, `"x"` | As `LineChart`. |
| `valueKey` | `"value"` | Field holding the metric. |
| `label` | `"Value"` | Shown in the card and read by screen readers. |
| `color` | `"#3d8bf2"` | Line, area, dot and bar colour. |
| `currency`, `locale` | — | Formats the card value as money (`Intl.NumberFormat`). |
| `formatValue` | number | Overrides the card value format. |
| `restingIndex` | `"last"` | Where the card sits when nothing is hovered. |
| …rest | | Any `LineChart` prop (`height` 220, `yTicks` 6, `referenceLines`, `activeIndex`/`onActiveIndexChange`, `loading`, …). |

## BarChart

The bar engine. Every bar design below is a preset of it, so anything a
preset does can be mixed into another (a stacked chart with an average
pill, a diverging chart with value labels…).

```jsx
import { BarChart } from "../components/Charts";

// grouped: one bar per series side by side
<BarChart data={classes} xKey="cls" series={[{ key: "boys", label: "Boys" }, { key: "girls", label: "Girls" }]} valueLabels="all" />

// stacked, synced with a LineChart through one activeIndex
<BarChart data={months} xKey="m" stacked series={[{ key: "paid" }, { key: "partial" }, { key: "unpaid" }]}
  activeIndex={active} onActiveIndexChange={setActive} />
```

**Spotlight:** the spotlighted bar is the hovered one, else the selected
one (`selectable`, click or Enter), else the resting one (`restingIndex`).
`emphasis` decides what the others do: `"dim"` (fade), `"mute"` (switch to
their tint, `series[].mutedColor`), `"lighten"` (the spotlighted bar
brightens) or `"none"`. With `groupBy`, `highlight="group"` spotlights the
whole cluster.

**Keyboard:** focus the chart, ← → / Home / End read the bars (a screen
reader announces "Feb · W6: $22,000"), Enter selects and calls
`onBarClick`, Esc clears. A hidden table holds every number.

| Prop | Default | |
| --- | --- | --- |
| `data`, `xKey` | `[]`, `"x"` | Rows of `{ [xKey]: x, [seriesKey]: value }`. x may be labels or Dates. |
| `series` | — | `[{ key, label?, color?, negativeColor?, mutedColor?, mutedNegativeColor? }]`. Colours default to `SERIES_COLORS`; muted ones to a tint of the colour. |
| `stacked` | `false` | Stack the series (positives up, negatives down) instead of grouping them side by side. Only the outer segment gets rounded. |
| `groupBy`, `formatGroup` | — | Key or `(row, i) => group`: consecutive rows with the same group cluster together under one axis label (weeks under their month). |
| `shape` | `"bar"` | `"step"`: touching columns drawn as one stepped area with dividers (first visible series). |
| `height` | `240` | px. The width follows the container. |
| `barRadius` | `6` | Corner radius at the value end, px, or `"full"` for a round cap. |
| `barPadding` | `0.3` | Share of each slot left empty (0 = touching). |
| `maxBarWidth`, `minBarWidth` | `48`, `2` | Bar width limits, px. |
| `groupGap` | `0.8` | Extra space between groups, in bar slots. |
| `grid`, `showXAxis`, `showYAxis` | `true` | |
| `xTickInterval` | auto | Label every n-th bar (7 for weekly marks on daily data). Auto thins labels so they never overlap. |
| `referenceLines` | `[]` | `[{ y, label?, color?, variant? }]`. `y: "average"` uses the mean of the first series (label defaults to "Avg …"). `variant: "dashed"` (label on the right) or `"pill"` (dotted line, dark pill label on the left). |
| `yDomain`, `yTicks`, `includeZero` | auto, `5`, `true` | As `LineChart`. |
| `formatY`, `formatX`, `formatTooltipX`, `formatValue` | numbers / labels / dates | Axis labels, tooltip heading, values. |
| `emphasis` | `"dim"` | `"dim"`, `"mute"`, `"lighten"`, `"none"` (see Spotlight). |
| `highlight` | `"bar"` | `"group"` spotlights the whole `groupBy` cluster. |
| `valueLabels` | `"none"` | `"active"` (spotlighted bar) or `"all"`. Inside the bar's top when it fits, above it otherwise; stacks show their total. |
| `activeLabel` | `"bold"` | How the spotlighted x label shows: `"bold"`, `"pill"` (tinted pill, spanning the cluster with `highlight="group"`), `"color"` (in the bar's colour), `"none"`. |
| `hoverBand` | `false` | Soft column behind the hovered bar. |
| `barPattern` | `"none"` | `"hatch"`: diagonal stripes in a lighter shade of each bar's colour (muted and spotlighted bars alike). |
| `activeLine` | `false` | Dashed line across the chart at the spotlighted bar's value, in its colour. |
| `tooltip` | `true` | `false`, or `({ index, row, x, series, formatValue }) => node`. |
| `tooltipVariant` | `"dark"` | `"dark"` small tooltip above the bar, `"card"` white card with value, label and a bar (as `MetricLineChart`), or `"stat"` white card with a small heading over a large value. All move beside the bar when it reaches the top. |
| `tooltipTrigger` | `"hover"` | `"spotlight"` keeps the tooltip on the spotlighted bar (selected or resting) when nothing is hovered. |
| `activeIndex` / `defaultActiveIndex` / `onActiveIndexChange` | — | The hovered bar (index or `null`). Control it to sync charts. |
| `selectable`, `selectedIndex` / `defaultSelectedIndex` / `onSelectedIndexChange` | `false` | Click / Enter pins a bar; clicking it again unpins. |
| `restingIndex` | — | Spotlight when nothing is hovered or selected: index, `"last"`, `"first"`, `"max"`, `"min"`. |
| `hiddenSeries` / `defaultHiddenSeries` / `onHiddenSeriesChange` | `[]` | Keys of hidden series (legend toggles). |
| `legend` | when > 1 series | |
| `onBarClick(row, index)` | — | Click or Enter on a bar. |
| `loading` | `false` | Grey pulsing bars. |
| `emptyText` | "No data to show yet" | |
| `animate` | `true` | Bars grow from the axis one after another; changes glide. |
| `ariaLabel` | `"Bar chart"` | |

## Bar designs

All take `data`, `xKey`, `valueKey` (default `"value"`), `label`, `color`,
`currency` / `locale` / `formatValue`, and pass every other prop to
`BarChart` (so `height`, `selectedIndex`, `onBarClick`, `loading`… work on
each).

### DivergingBarChart — "Profit over time"

Positive bars rise in `positiveColor` (cyan), negative ones drop in
`negativeColor` (red), with round caps. Weeks cluster under their month
(`groupBy`); the spotlighted month keeps full colour, the others fade to
tints, and its label sits in a pill. Rests on the latest month; click pins one.

```jsx
<DivergingBarChart data={weeks} xKey="week" valueKey="profit" groupBy="month" label="Profit" currency="XAF" />
```

### StepBarChart — "Balance" histogram

Touching columns under one tinted area with a stepped top edge, faint
dividers and a dotted average line with a pill label. Hover lights a
column. `average` (default `true`), `averageLabel` (string or `(avg) => string`).

```jsx
<StepBarChart data={days} xKey="day" valueKey="rate" label="Balance" formatValue={(v) => `${v.toFixed(1)}%`} />
```

### HighlightBarChart — one bar in colour

Wide neutral bars (`mutedColor`), the spotlighted one in `color` with its
value inside its top and its label in a pill, plus the average pill line.
Hover moves the spotlight, click pins it, otherwise it rests on the latest.

```jsx
<HighlightBarChart data={months} xKey="month" valueKey="balance" label="Balance" currency="XAF"
  selectedIndex={selected} onSelectedIndexChange={setSelected} />
```

### PillBarChart — slim daily bars

Many thin bars with round caps; hover fades the others and shows the date
and value.

```jsx
<PillBarChart data={days} xKey="date" valueKey="sales" label="Sales" currency="XAF" xTickInterval={7} />
```

### MetricBarChart — one KPI per period

Solid bars with rounded tops over a light grid; the hovered bar brightens
and a white card shows its value, label and date. Pairs with `MetricLineChart`.

```jsx
<MetricBarChart data={days} xKey="date" valueKey="views" label="Page views" xTickInterval={7} />
```

### HatchedBarChart — "Current balances"

Grey bars with light diagonal stripes; the spotlighted bar is striped in
`color` (orange), a dashed line marks its level across the chart, a card
above it shows the date and value, and its axis label takes the colour. The
card stays up when nobody hovers: on the selected bar (click or Enter), else
on the latest (`restingIndex`). Y labels are compact money ("$20K") when
`currency` is given; Date x values show as "Jan" on the axis and "Jun 2025"
in the card. `mutedColor` sets the grey.

```jsx
<HatchedBarChart data={months} xKey="month" valueKey="balance" label="Balance" currency="USD"
  selectedIndex={selected} onSelectedIndexChange={setSelected} />
```

### Highlighting a range

`LineChart` and `BarChart` (so every bar preset) take
`highlightRange={[startIndex, endIndex]}`: a soft band behind those points,
e.g. the selected reporting period inside a longer trend.

## Micro charts

Small charts for metric cards: no axes, sized by their container, a short
tooltip on hover, `role="img"` / `role="meter"` with a label.

```jsx
import { Sparkline, MiniBars, MicroProgress, SegmentBar } from "../components/Charts";

<Sparkline data={[{ label: "Sep 2026", value: 134e6 }, …]} color="#0ea7e9" highlight={[9, 11]}
  formatValue={money.compact} ariaLabel="Tuition collected per month" />
<MiniBars data={months} color="#14b8a6" highlight={[9, 11]} formatValue={money.compact} ariaLabel="…" />
<MicroProgress value={58.6} marker={56.1} label="Tuition collected" markerLabel="Last year: 56.1%" />
<SegmentBar segments={[{ key: "tuition", label: "Tuition", value: 233e6, color: "#0ea7e9" }, …]}
  activeKey={key} onActiveKeyChange={setKey} formatValue={money.compact} />
```

| Chart | Main props |
| --- | --- |
| Sparkline | `data`, `color`, `height`, `area`, `includeZero`, `highlight`, `formatValue`, `ariaLabel` |
| MiniBars | `data`, `color`, `mutedColor`, `height`, `highlight`, `formatValue`, `ariaLabel` |
| MicroProgress | `value`, `marker` (0–100), `color`, `height`, `label`, `markerLabel` |
| SegmentBar | `segments`, `activeKey` / `onActiveKeyChange`, `formatValue`, `ariaLabel` |

Styles: `.sss-micro*`, `.sss-micro-progress*`, `.sss-segment-bar*` in `global.css`.

## DonutChart

Shares of a whole as rounded slices with gaps. Bigger slices stand out
further from the ring, each slice's share and name sit beside it, and the
centre shows the total, or the hovered / selected slice. It fills its
parent's width; labels go beside the ring when there is room and in a
legend below it when there isn't.

```jsx
import { DonutChart, formatCompact } from "../components/Charts";

<DonutChart
  data={[{ label: "Campaign", value: 1520 }, { label: "Social media", value: 950 }, …]}
  centerLabel="User engagement"
  formatValue={formatCompact}
/>

// expenses by category, biggest first, selection controlled by the parent
<DonutChart data={categories} sort centerLabel="Total spent" formatValue={money}
  selectedKey={category} onSelectedKeyChange={setCategory} />
```

| Prop | Default | |
| --- | --- | --- |
| `data`, `nameKey`, `valueKey`, `keyKey` | — / `"label"` / `"value"` / `"key"` | Rows. Rows without a positive value are left out. |
| `colors` | `DONUT_COLORS` | Hex list or palette name; used in order. |
| `sort` | `false` | Largest slice first. |
| `startAngle` | `0` | Where the first slice starts (0° = top, clockwise). |
| `height` | `240` | Height of the ring's box (the legend adds below it). |
| `thickness` | `0.3` | Ring band as a share of the radius. |
| `varyThickness`, `minThickness` | `true` / `0.62` | Bigger slices stand out further; the smallest gets `minThickness` of the band. |
| `gap`, `cornerRadius` | `4` / `6` | Gap between slices and corner rounding (px). |
| `labels`, `labelWidth` | `"auto"` / `112` | `"outside"`, `"legend"`, `"none"` or `"auto"` (outside when it fits). |
| `centerLabel`, `centerValue`, `centerContent`, `showActiveInCenter` | `"Total"` / total / — / `true` | Centre text; `centerContent` may be `({ slice, total, format }) => node`. |
| `formatValue`, `currency`, `locale` | grouped number | Value formatting (`currency` must be an ISO code). |
| `activeKey` / `onActiveKeyChange` | — | Hovered slice (controlled or not). |
| `selectedKey` / `defaultSelectedKey` / `onSelectedKeyChange`, `selectable` | — / `null` / — / `true` | Click a slice or label to keep it in the centre; click again to clear. |
| `onSliceClick(row, slice)` | — | Drill down. |
| `loading`, `emptyMessage` | `false` / `"No data yet"` | Skeleton ring / empty ring with a message. |
| `animate`, `animationDuration` | `true` / `700` | Sweeps in on mount (skipped with reduced motion). |
| `ariaLabel` | `"Breakdown"` | Screen-reader summary prefix; labels are keyboard-focusable buttons. |

Styles: `.sss-donut*` in `global.css`; dark mode follows the app setting.
