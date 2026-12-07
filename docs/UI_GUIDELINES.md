# UI & Component Guidelines

How we build UI in the desktop app so it stays consistent and scales.
The teacher specialty page (`src/pages/Administrators/TeacherSpecialty.jsx`)
and its assign drawer (`src/DrawerContent/TeacherSpecialty/AssignTeacherSpecialty.jsx`)
are the reference implementation.

## 1. Reuse components before writing markup

Look in `src/components/` first. Use what exists, even if a page needs a
small variation; add a prop to the shared component rather than copying it.

| Need | Use |
| --- | --- |
| Any button or button-looking link (see §3a) | `components/Buttons/Button` (+ `CloseButton` for dialog headers) |
| Empty, error or "nothing selected" fallback | `components/errors/EmptyState` (actions are `Button`s) |
| Search field | `components/input/search` (`SearchInput`) |
| Loading placeholder | `components/SkeletonPageLoader/RectangularSkeleton` |
| Drawer | `components/drawer/DrawerTrigger` |
| Form errors | `components/errors/FormErrorBanner` + `hooks/form/useFormError` |
| A request that failed to load in a dialog or drawer (retry + close) | `components/errors/QueryErrorState` |
| Empty list whose fix is creating the first item (small mascot + create button opening its drawer) | `components/errors/CreateFirstState` |
| Keep a rendering error inside one area (already around every page, `CustomModal` and `Drawer`) | `components/errors/ErrorBoundary` |
| Enter CA, exam or resit scores (all states, inline validation) | `components/Evaluation/ScoreEntryDialog` + `hooks/evaluation/useScoreEntry` |
| Tooltip (hover hint only) | `components/Tooltips/Tooltip` |
| Click-to-open list / small panel | `components/Popover/Popover` (inside a dialog, pass `portal={false}` when it holds an input, or the dialog's focus trap blocks typing) |
| Dialog | `ModalButton` (`components/DataTableComponents/ActionComponent`) + content in `src/ModalContent/` |
| Teacher summary / full profile | `components/Card/TeacherCard` / `ModalContent/Teacher/TeacherQuickView` |
| Pick teachers from a list (all states built in) | `components/Teacher/TeacherSelectList` |
| Course summary | `components/Card/CourseCard` (+ `CourseStatusPill`), drawer header `DrawerContent/Course/CourseSummary` |
| One line of chips with a "+N" popover | `components/Card/ChipRow` |
| Teacher course/specialty counts | `components/Card/TeacherStats` |
| Confirmation dialog (title, copy, optional fields, error banner) | `components/Modals/ConfirmDialog` |
| Multi-step drawer step bar | `components/Wizard/WizardStepBar` |
| Spreadsheet import (choose file, match columns, review) | `ModalContent/Import/ImportWizzard` opened with `{ moduleState, moduleColumns, module }`; state in `hooks/import/useImportWizard`, parsing in `utils/file/importSpreadsheet` |
| Pick a file column for a field (search, sample values, used columns) | `components/Import/ColumnSelect` |
| File drop area with reading / error / chosen states | `components/Import/ImportDropzone` |
| Status label with tone (and live pulse) | `components/Election/StatusPill` |
| Person (student, teacher, admin) avatar + name + type | `components/Election/ParticipantIdentity` |
| Pick one student, teacher or administrator | `components/Election/PersonPicker` |
| KPI tile / white panel with header | `components/Election/StatTile` / `components/Election/SectionCard` |
| Who-can-vote / who-can-apply audience picker | `components/Election/ParticipantAudiencePicker` |
| Election card, lifecycle timeline, vote share bar, office holder card | `components/Election/*` |
| Primary action + "⋯" menu for an election (dialogs/drawers stay open after the menu closes) | `components/Election/ElectionActions` |
| Menu that closes when an item is picked | `components/Popover/Popover` with children as `({ close }) => …` |
| Plan summary card (ribbon, price, gains vs current plan) | `components/Subscription/PlanCard` |
| Usage of a limited feature (meter + status) | `components/Subscription/UsageCard` / `UsageMeter` |
| Plan recommendation banner / feature-by-plan table | `components/Subscription/RecommendationHero` / `PlanComparisonTable` |
| Chart (gauge, …) and its card, trend badge, ⋯ menu | `components/Charts` (`GaugeChart`, `GaugeCard`, `GoalGauge`, `ScoreGauge`, `HeatmapChart`, `CalendarHeatmap`, `LineChart`, `MetricLineChart`, `BarChart`, `DivergingBarChart`, `StepBarChart`, `HighlightBarChart`, `PillBarChart`, `MetricBarChart`, `HatchedBarChart`, `DonutChart`, micro charts `Sparkline` / `MiniBars` / `MicroProgress` / `SegmentBar`, `ChartCard`, `TrendBadge`); see `components/Charts/README.md`. The `ChartComponents/` and `chartcomponents/` folders are legacy |

Only create a new component when nothing reusable exists, and put it in
`src/components/` so the next page can use it. Pieces that only one page
will ever use can live in that page's file.

## 2. Shared logic lives in hooks and utils

- Generic hooks go in `src/hooks/common/` (e.g. `useDebounce`,
  `useEscapeKey`). Do not
  redefine helpers like `useDebounce` inside a component file.
- Domain helpers go in `src/utils/<domain>/` (e.g.
  `utils/teacher/teacherFilters.js` for search and empty-list handling).
- Data hooks accept an optional `options` argument for react-query options
  instead of being copied for a new use case.

## 3. Styling

- **Do not create new stylesheet files.** Use the classes in
  `src/styles/utility.css` (spacing, colours, `text-iron-*`, `primary-*`,
  `font-size-*`, `scroll-bar-sm`, …) and Bootstrap utilities.
- If a style cannot be expressed with utilities (hover, focus, selected
  states, grid templates), add a small, prefixed block to
  `src/styles/global.css` (e.g. `.teacher-card*`). Keep this rare.
- Use the colour variables (`--primary-color-*`, `--iron-*`), not hex codes.
- Keep inline `style` for one-off values only (a width, a min-height).

## 3a. Buttons

`components/Buttons/Button` is the only button. Never style a `<button>`
with utility classes (`primary-background text-white px-3 py-2 …`) or add a
feature-specific `*-btn` class; the styles live in the `.sss-btn` block of
`global.css`.

```jsx
import Button, { CloseButton } from "../../components/Buttons/Button";

<Button onClick={save} loading={isPending}>Save</Button>          // call to action
<Button variant="secondary" onClick={handleClose}>Cancel</Button>  // white, bordered
<Button variant="outline" icon={RefreshCw}>Try again</Button>      // brand border
<Button variant="ghost" icon={ArrowLeft}>Back</Button>             // no surface until hovered or pressed
<Button variant="link" size="sm">Show more</Button>                // inline text
<Button variant="soft" icon={Plus}>Add day</Button>                // tinted
<Button danger onClick={remove}>Delete</Button>                    // red, any variant
<Button variant="ghost" size="sm" icon={Trash2} aria-label="Remove" />  // icon-only
<CloseButton onClick={handleClose} />                              // dialog header
```

| Prop | Values |
| --- | --- |
| `variant` | `pressable` (default), `primary`, `secondary`, `outline`, `soft`, `ghost`, `link` |
| `danger` | red version of the variant, for destructive actions |
| `size` | `sm` 32px (cards, compact rows, table toolbars), `md` 36px (default, page toolbars, footers), `lg` 44px (auth forms, landing CTAs) |
| `shape` | `rounded` (default), `pill`, `circle` (icon-only) |
| `icon` / `iconRight` | a Lucide component (`Plus`), an Iconify name (`"lucide:plus"`) or an element |
| `loading` | spinner in place of the label, same width, disabled while pending. Use it instead of `{isPending ? <SingleSpinner /> : "Save"}` |
| `disabled` | the disabled look is built in; don't add `opacity-50` or inline opacity |
| `block` | full width |
| `href` | renders an `<a>` that looks like a button |

- `type` defaults to `"button"`; pass `type="submit"` inside a `<form>`.
- With no children the button is icon-only: give it an `aria-label`.
- `className` is for layout only (`w-50`, `ms-auto`, `mt-2`, `flex-shrink-0`).
  If a usage needs a different look, add a variant to `Button`.
- Dialog footers: `<Button variant="secondary" className="w-50">Cancel</Button>`
  next to `<Button className="w-50" loading={isPending}>Confirm</Button>`.
- Dialog / drawer triggers: put a `Button` inside `ModalButton` /
  `DrawerTrigger` rather than styling the trigger's `classname`, so the
  trigger is a real, focusable button.
- Every call to action uses the default `pressable` variant: a raised,
  tactile button in the brand colour. `primary` is the same colour without
  the 3D effect; it is kept as an opt-in and nothing uses it today.
- Buttons are raised, in this order of strength: `pressable` (ledge and
  drop shadow) > `secondary` > `outline` > `ghost` (barely there). The three
  lighter ones share one behaviour: they lift 1px on hover and sink 1px
  with an inset shadow when pressed. Disabled buttons are flat. `primary`,
  `soft` and `link` stay flat.
- `outline` is a brand-bordered alternative to the main call to action
  ("Try again", "Generate again"); `secondary` is for neutral actions
  (Cancel, Import, Jobs).
- `ghost` hover and press tints follow its own text colour (neutral on grey
  text, brand on brand-coloured text, red with `danger`). Set the text
  colour on the parent to change the tint.
- Dark surfaces (`.dark-bg`) restyle the variants automatically.

Not every `<button>` is a `Button`: selectable cards, chips and toggles
(`aria-pressed`), tabs, segmented controls (`role="radio"`), accordion
headers, menu rows and editor toolbars stay native `<button>`s with their own
component styles.

## 4. Layout, height and scrolling

- Never cap content with fixed viewport heights like `maxHeight: "75dvh"`.
- Layouts already give the page a bounded height. Make the page `h-100`,
  keep toolbars `flex-shrink-0`, and make exactly one region scroll:

  ```jsx
  <div className="flex-grow-1 scroll-bar-sm over-flow-y-auto" style={{ minHeight: 0 }}>
  ```

- In drawers, fixed headers (summary, search) sit outside `.drawer-content`;
  only the list goes inside it; actions go in `.drawer-footer`.

## 5. Every list handles every state

Each list or grid renders one of these, checked in this order:

1. **Nothing selected yet**: `EmptyState mascot="empty"` explaining what to do.
2. **Loading**: skeletons in the same grid as the real content.
3. **Error**: `EmptyState mascot="error"` with the server's title and description.
4. **Empty**: `EmptyState mascot="sad"` with an action (e.g. "Assign Teacher").
   When it matters, say *why* it is empty (e.g. "no teachers created yet" vs
   "all eligible teachers already assigned") and link to the fix.
5. **No search results**: `EmptyState mascot="notFound"` with "Clear search".
6. **Content.**

For teacher pickers, `TeacherSelectList` already renders states 2 to 6; pass
it the `empty` copy. `useSpecialtyTeachersEmptyState` builds that copy for
"teachers of a specialty" lists, telling "no teachers created yet" apart
from "none assigned to this specialty".

Mascots are small and centred: pass `height="100%"` and a small
`mascotHeight` (`6rem` to `7rem`).

Some endpoints answer **404 for an empty list**. Treat that as state 4, not
state 3, and do not retry it (`isEmptyListError` / `retryUnlessEmpty` in `utils/query/emptyList`).

## 6. Cards stay the same size; details open on demand

Cards are summaries. They never grow or expand in place, because one tall
card stretches its whole grid row and breaks scanning. Use three layers:

1. **Card**: fixed size.
   - Auto-fill grid (`.teacher-card-grid`) with `align-items: stretch` and
     cards at `height: 100%`; footers pushed down with `margin-top: auto`.
   - Chip rows are one line with a cap (`MAX_CHIPS`).
   - Long text is truncated to one line with the full value in `title`.
2. **Popover** for "more of the same": the `+N` chip is a button that opens
   `Popover` with the full list. Use a popover, not a hover tooltip, for
   anything the user needs to read; tooltips can't be reached by keyboard.
3. **Dialog** for the full record: a "View details" button opens a
   `ModalContent` component through `ModalButton`, showing everything the
   card can't (e.g. institution and year per qualification). Pass the data
   the card already has as `rowData` so it opens instantly.

Avoid a second drawer on top of a drawer; use a dialog.

### Popovers and dialogs inside cards and drawers

- React events from portalled content still bubble through the React tree.
  Stop click/keydown propagation at the boundary so using a popover or
  dialog never toggles the card's selection (`Popover` does this itself;
  wrap `ModalButton` in an element that stops propagation).
- A selectable card only reacts to Enter/Space when the card itself has
  focus (`event.target === event.currentTarget`), so buttons inside it work.
- Drawers close on Escape. Popovers and dialogs use `useEscapeKey` so Escape
  closes only the top layer.

Read-only tables (previews) pass `selectable={false}` to `Table` so no
selection checkboxes appear.

## 7. Search and selection

- Every search box filters something. Debounce it (`useDebounce`, ~250ms) and
  match every word of the query against all visible fields.
- Disable search when there is nothing to search; show "X of Y" counts.
- Don't add a Filter button when search already covers the need.
- Selectable cards are keyboard accessible (`role="button"`, `tabIndex`,
  Enter/Space, `aria-pressed`). Keep selection in a `Set`, offer
  Select all / Deselect all for the visible items, show "N selected", disable
  the primary action until something is selected, and clear the selection
  after success.
