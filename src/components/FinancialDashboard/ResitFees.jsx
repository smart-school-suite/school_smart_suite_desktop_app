import { useMemo } from "react";
import { useSelector } from "react-redux";
import { BarChart } from "../Charts";
import { DashboardPanel, LegendDot, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useResitPayments, useResitsByLevel, useTopResitCourses } from "../../hooks/dashboard/useDashboardData";

/**
 * Resit analytics as one bento grid:
 *   - paid vs expected resit fees (the large tile)
 *   - resit fees by level (paid and outstanding, one stacked bar per level)
 *   - number of resits by level
 *   - the five courses with the most resits
 * Only the fees-by-level tile is a chart; the rest are figures and bars in
 * shades of the app blue, so the section reads as numbers, not a chart wall.
 */

// App blue (utility.css). The bar chart blends colours in JS, so it needs hex values.
const PAID_COLOR = "#0286c7"; // --primary-color-600
const OWED_COLOR = "#bae7fd"; // --primary-color-200
const OWED_COLOR_DARK = "#7dd4fc"; // --primary-color-300, apart from the paid blue on the dark panel
// Darkest shade for the level with the most resits, lighter for the rest.
const RANK_SHADES = ["var(--primary-color-600)", "var(--primary-color-500)", "var(--primary-color-400)", "var(--primary-color-300)"];

const grouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : 0;
};
const percent = (part, whole) => (whole > 0 ? (part / whole) * 100 : 0);
const formatPercent = (value) => `${value.toFixed(1)}%`;

function useMoney() {
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency);
  // "XAF 325,000" in full, "XAF 325K" where space is short; any currency text works.
  return useMemo(() => {
    const prefix = currency ? `${currency} ` : "";
    return {
      full: (value) => (Number.isFinite(value) ? `${prefix}${grouped.format(value)}` : "—"),
      short: (value) => (Number.isFinite(value) ? `${prefix}${compact.format(value)}` : "—"),
    };
  }, [currency]);
}

function ResitFees() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <section className="sss-resit d-flex flex-column gap-2" aria-labelledby="resit-fees-heading">
      <div className="d-flex flex-column px-1">
        <h2 id="resit-fees-heading" className={`fw-semibold font-size-sm m-0 ${darkMode ? "text-iron-100" : "text-iron-800"}`}>
          Resits
        </h2>
        <span className="font-size-xs text-iron-500">Who is resitting, in which courses, and how much of the resit fees has come in.</span>
      </div>
      <div className="sss-resit__grid">
        <div className="sss-resit__tile sss-resit__tile--payments"><ResitPayments /></div>
        <div className="sss-resit__tile sss-resit__tile--fees"><ResitFeesByLevel /></div>
        <div className="sss-resit__tile sss-resit__tile--levels"><ResitsByLevel /></div>
        <div className="sss-resit__tile sss-resit__tile--courses"><TopResitCourses /></div>
      </div>
    </section>
  );
}
export default ResitFees;

/** Large tile: resit fees paid against expected, with the figures behind the rate. */
function ResitPayments() {
  const TITLE = "Resit Fees Collected";
  const { data, isLoading, error } = useResitPayments();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const money = useMoney();

  if (isLoading) return <PanelSkeleton height="16rem" />;
  if (error) return <PanelError title={TITLE} />;

  const expected = toNumber(data?.data?.expected_amount);
  // Never show more paid than billed (a refund or a rounding error upstream).
  const paid = Math.min(toNumber(data?.data?.paid_amount), expected || Infinity);
  const outstanding = Math.max(0, expected - paid);
  const rate = percent(paid, expected);
  const resits = toNumber(data?.data?.total_resits);
  const students = toNumber(data?.data?.students_with_resits);
  const settled = Math.min(toNumber(data?.data?.students_fully_paid), students);
  const strong = darkMode ? "text-iron-100" : "text-iron-800";

  return (
    <DashboardPanel title={TITLE} description="Resit fees paid against what was billed." bodyClassName="sss-resit__hero">
      {expected === 0 ? (
        <Empty>No resit fees have been billed this year yet.</Empty>
      ) : (
        <div className="d-flex flex-column gap-3 h-100">
          <div className="d-flex align-items-start justify-content-between gap-2">
            <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
              <span className="font-size-xs text-iron-500">Paid so far</span>
              <span className={`fw-semibold text-nowrap ${strong}`} style={{ fontSize: "1.75rem", lineHeight: 1.15, letterSpacing: "-0.01em" }}>
                {money.full(paid)}
              </span>
              <span className="font-size-xs text-iron-500">
                of <span className={`fw-medium ${strong}`}>{money.full(expected)}</span> expected
              </span>
            </div>
            <span className="sss-resit__rate" title="Share of the expected resit fees that has been paid">
              {formatPercent(rate)}
            </span>
          </div>

          {/* Expected, paid and outstanding side by side, each against what was expected. */}
          <div className="sss-resit__compare my-auto">
            <CompareBar label="Expected" value={money.full(expected)} percent={100} color="var(--primary-color-200)" strong={strong} />
            <CompareBar label="Paid" value={money.full(paid)} percent={rate} color="var(--primary-color-600)" strong={strong} />
            <CompareBar
              label="Outstanding"
              value={money.full(outstanding)}
              percent={100 - rate}
              color="var(--primary-color-400)"
              strong={strong}
              note={`${formatPercent(100 - rate)} of expected`}
            />
          </div>

          <div className="sss-resit__figures mt-auto">
            <Figure label="Resits billed" value={grouped.format(resits)} />
            <Figure label="Average fee per resit" value={resits > 0 ? money.full(expected / resits) : "—"} />
            <Figure
              label="Students paid in full"
              value={
                <>
                  {grouped.format(settled)}
                  <span className="fw-normal text-iron-500"> / {grouped.format(students)}</span>
                </>
              }
            />
            <Figure label="Students still owing" value={grouped.format(students - settled)} />
          </div>
        </div>
      )}
    </DashboardPanel>
  );
}

/** One stacked bar per level: paid at the bottom, still owed on top. */
function ResitFeesByLevel() {
  const TITLE = "Resit Fees by Level";
  const { data, isLoading, error } = useResitsByLevel();
  const darkMode = useSelector((state) => state.theme.darkMode);
  const money = useMoney();
  const owedColor = darkMode ? OWED_COLOR_DARK : OWED_COLOR;

  const rows = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : []).map((item) => {
        const expected = toNumber(item?.expected_amount);
        const paid = Math.min(toNumber(item?.paid_amount), expected);
        return { level: item?.level_name ?? item?.level ?? "—", paid, outstanding: expected - paid };
      }),
    [data]
  );

  if (isLoading) return <PanelSkeleton height="16rem" />;
  if (error) return <PanelError title={TITLE} />;

  return (
    <DashboardPanel
      title={TITLE}
      description="Resit fees paid and still owed at each level."
      aside={
        <div className="d-flex flex-wrap justify-content-end gap-3">
          <LegendDot color={PAID_COLOR} label="Paid" />
          <LegendDot color={owedColor} label="Outstanding" />
        </div>
      }
    >
      <div className={darkMode ? "sss-chart-card--dark" : ""} style={darkMode ? { background: "transparent" } : undefined}>
        <BarChart
          data={rows}
          xKey="level"
          stacked
          series={[
            { key: "paid", label: "Paid", color: PAID_COLOR },
            { key: "outstanding", label: "Outstanding", color: owedColor },
          ]}
          height={210}
          legend={false}
          maxBarWidth={44}
          formatValue={money.full}
          formatY={money.short}
          emphasis="dim"
          emptyText="No resit fees billed yet"
          ariaLabel="Resit fees paid and outstanding by level"
        />
      </div>
    </DashboardPanel>
  );
}

/** Number of resits at each level, as figures with a bar of their share. */
function ResitsByLevel() {
  const TITLE = "Resits by Level";
  const { data, isLoading, error } = useResitsByLevel();
  const darkMode = useSelector((state) => state.theme.darkMode);

  const { levels, total } = useMemo(() => {
    const list = (Array.isArray(data?.data) ? data.data : []).map((item) => ({
      key: item?.level_id ?? item?.level,
      label: item?.level_name ?? `Level ${item?.level ?? "—"}`,
      count: toNumber(item?.total_resits),
    }));
    // Shade by rank: the level with the most resits gets the darkest blue.
    const ranked = [...list].sort((a, b) => b.count - a.count);
    list.forEach((level) => {
      level.shade = RANK_SHADES[Math.min(ranked.indexOf(level), RANK_SHADES.length - 1)];
    });
    return { levels: list, total: list.reduce((sum, level) => sum + level.count, 0) };
  }, [data]);

  if (isLoading) return <PanelSkeleton height="16rem" />;
  if (error) return <PanelError title={TITLE} />;
  const strong = darkMode ? "text-iron-100" : "text-iron-800";

  return (
    <DashboardPanel
      title={TITLE}
      description="How many course resits each level has."
      aside={<span className="font-size-xs text-iron-500 text-nowrap">{grouped.format(total)} in total</span>}
    >
      {total === 0 ? (
        <Empty>No resits this year.</Empty>
      ) : (
        <ul className="sss-resit__levels list-unstyled m-0">
          {levels.map((level) => {
            const share = percent(level.count, total);
            return (
              <li key={level.key} className={`sss-resit__level ${darkMode ? "bg-iron-900" : "bg-iron-50"}`}>
                <span className="font-size-xs text-iron-500 text-truncate">{level.label}</span>
                <span className={`fw-semibold ${strong}`} style={{ fontSize: "1.25rem", lineHeight: 1.2 }}>
                  {grouped.format(level.count)}
                </span>
                <span className="sss-resit__share" role="img" aria-label={`${formatPercent(share)} of all resits`}>
                  <span style={{ width: `${share}%`, background: level.shade }} />
                </span>
                <span className="font-size-xs text-iron-500">{formatPercent(share)} of resits</span>
              </li>
            );
          })}
        </ul>
      )}
    </DashboardPanel>
  );
}

/** The five courses with the most resits, ranked, with bars against the top course. */
function TopResitCourses() {
  const TITLE = "Most Resat Courses";
  const { data, isLoading, error } = useTopResitCourses();
  const darkMode = useSelector((state) => state.theme.darkMode);

  const courses = useMemo(
    () =>
      (Array.isArray(data?.data) ? data.data : [])
        .map((item) => ({
          key: item?.course_id ?? item?.course_code,
          code: item?.course_code ?? "",
          title: item?.course_title ?? "Untitled course",
          level: item?.level,
          count: toNumber(item?.total_resits),
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 5),
    [data]
  );

  if (isLoading) return <PanelSkeleton height="16rem" />;
  if (error) return <PanelError title={TITLE} />;
  const top = courses[0]?.count ?? 0;
  const strong = darkMode ? "text-iron-100" : "text-iron-800";

  return (
    <DashboardPanel title={TITLE} description="The five courses with the most resits.">
      {courses.length === 0 ? (
        <Empty>No resits this year.</Empty>
      ) : (
        <ol className="sss-resit__courses list-unstyled m-0">
          {courses.map((course, index) => (
            <li key={course.key} className="sss-resit__course">
              <span className={`sss-resit__rank ${index === 0 ? "sss-resit__rank--top" : ""}`} aria-hidden="true">
                {index + 1}
              </span>
              <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
                <div className="d-flex align-items-baseline gap-2" style={{ minWidth: 0 }}>
                  <span className={`font-size-sm fw-medium text-truncate ${strong}`} title={course.title}>
                    {course.title}
                  </span>
                  <span className="font-size-xs text-iron-500 text-nowrap">
                    {course.code}
                    {course.level ? ` · Level ${course.level}` : ""}
                  </span>
                </div>
                <span className="sss-resit__share" aria-hidden="true">
                  <span
                    style={{
                      width: `${percent(course.count, top)}%`,
                      background: index === 0 ? "var(--primary-color-600)" : "var(--primary-color-400)",
                    }}
                  />
                </span>
              </div>
              <span className={`font-size-sm fw-semibold text-end ${strong}`}>
                {grouped.format(course.count)}
                <span className="visually-hidden"> resits</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </DashboardPanel>
  );
}

function CompareBar({ label, value, percent: share, color, strong, note }) {
  const width = Math.max(0, Math.min(100, share));
  return (
    <div className="d-flex flex-column gap-1">
      <div className="d-flex align-items-baseline justify-content-between gap-2">
        <span className="font-size-xs text-iron-500">{label}</span>
        <span className={`font-size-sm fw-semibold text-nowrap ${strong}`}>
          {value}
          {note && <span className="fw-normal font-size-xs text-iron-500 ms-1">· {note}</span>}
        </span>
      </div>
      <span className="sss-resit__bar" role="img" aria-label={`${label}: ${value}`}>
        <span style={{ width: `${width}%`, background: color }} />
      </span>
    </div>
  );
}

function Figure({ label, value, accent }) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  return (
    <div className={`d-flex flex-column gap-1 rounded-3 px-3 py-2 ${darkMode ? "bg-iron-900" : "bg-iron-50"}`} style={{ minWidth: 0 }}>
      <span className="d-flex align-items-center gap-1 font-size-xs text-iron-500 text-truncate">
        {accent && <span className="rounded-circle flex-shrink-0" style={{ width: 8, height: 8, background: accent }} aria-hidden="true" />}
        {label}
      </span>
      <span className={`fw-semibold font-size-sm text-truncate ${darkMode ? "text-iron-100" : "text-iron-800"}`}>{value}</span>
    </div>
  );
}

function Empty({ children }) {
  return (
    <div className="d-flex align-items-center justify-content-center h-100 py-5 text-center font-size-sm text-iron-500">{children}</div>
  );
}
