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
│   ├── TrendBadge    "↗ 25%" pill, coloured by whether the change is good news
│   ├── palettes.js   named colour ramps (mint, primary, health, risk…)
│   ├── color.js      hex helpers, gradient sampling (colorAt)
│   ├── geometry.js   polar maths, rounded ring sectors, tight bounds
│   └── format.js     number formatting, snapping to a step
└── Gauge/
    ├── GaugeChart    the chart
    ├── GaugeCard     GaugeChart inside a ChartCard with a summary line
    ├── GoalGauge     thin open arc with a knob: progress towards a goal
    ├── ScoreGauge    fine tick marks around a tinted dial: a score out of a maximum
    └── gaugeModel.js pure maths (value ↔ angle, segments, bands)
```

Generic hooks used by the charts live in `src/hooks/common/`
(`useControllableState`, `useAnimatedNumber`, `useElementSize`,
`usePrefersReducedMotion`). Styles are the `.sss-chart*` / `.sss-gauge*`
block at the end of `src/styles/global.css`.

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
