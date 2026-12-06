import { useMemo } from "react";
import { useSelector } from "react-redux";
import { BarChart } from "../Charts";
import { DashboardPanel, LegendDot, PanelError, PanelSkeleton } from "../Dashboard/DashboardPanel";
import { useResitPayments, useResitsByLevel, useTopResitCourses } from "../../hooks/dashboard/useDashboardData";

/**
 * Resit analytics as one compact bento:
 *   - a solid blue tile: resit fees paid against expected, and a dot per
 *     student showing who has paid in full
 *   - resits by level: one strip, each level a block sized by its count
 *   - resit fees by level: the only chart (paid and outstanding, stacked)
 *   - the five courses with the most resits, ranked
 * Everything is in shades of the app blue.
 */

// App blue (utility.css). The bar chart blends colours in JS, so it needs hex values.
const PAID_COLOR = "#0286c7"; // --primary-color-600
const OWED_COLOR = "#bae7fd"; // --primary-color-200
const OWED_COLOR_DARK = "#7dd4fc"; // --primary-color-300, apart from the paid blue on the dark panel
// Level blocks, darkest for the level with the most resits.
const LEVEL_SHADES = ["--primary-color-700", "--primary-color-600", "--primary-color-500", "--primary-color-300"];
// At most this many dots in the students grid; above it each dot stands for several students.
const MAX_DOTS = 100;
const CHART_HEIGHT_PX = 205;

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
  return (
    <div className="sss-resit">
      <div className="sss-resit__grid">
        <div className="sss-resit__tile sss-resit__tile--payments"><ResitPayments /></div>
        <div className="sss-resit__tile sss-resit__tile--levels"><ResitsByLevel /></div>
        <div className="sss-resit__tile sss-resit__tile--fees"><ResitFeesByLevel /></div>
        <div className="sss-resit__tile sss-resit__tile--courses"><TopResitCourses /></div>
      </div>
    </div>
  );
}
export default ResitFees;

/** Solid blue tile: share of the resit fees paid, the amounts, and a dot per student. */
function ResitPayments() {
  const { data, isLoading, error } = useResitPayments();
  const money = useMoney();

  if (isLoading) return <PanelSkeleton height="15rem" />;
  if (error) return <PanelError title="Resit Fees Collected" />;

  const expected = toNumber(data?.data?.expected_amount);
  // Never show more paid than billed (a refund or a rounding error upstream).
  const paid = Math.min(toNumber(data?.data?.paid_amount), expected);
  const rate = percent(paid, expected);
  const resits = toNumber(data?.data?.total_resits);
  const students = toNumber(data?.data?.students_with_resits);
  const settled = Math.min(toNumber(data?.data?.students_fully_paid), students);

  // One dot per student, or per group of students when there are many.
  const perDot = Math.max(1, Math.ceil(students / MAX_DOTS));
  const dots = Math.ceil(students / perDot);
  const filled = Math.round(settled / perDot);

  return (
    <section className="sss-resit__hero" aria-label="Resit fees collected">
      <div className="d-flex align-items-start justify-content-between gap-2">
        <span className="sss-resit__hero-label">Resit fees collected</span>
        <span className="sss-resit__hero-chip">{grouped.format(resits)} resits</span>
      </div>

      {expected === 0 ? (
        <span className="sss-resit__hero-muted my-auto">No resit fees have been billed this year yet.</span>
      ) : (
        <>
          <div className="d-flex flex-column">
            <span className="sss-resit__hero-rate">{formatPercent(rate)}</span>
            <span className="sss-resit__hero-muted">
              <strong>{money.full(paid)}</strong> of {money.full(expected)}
            </span>
            <span className="sss-resit__hero-muted">{money.full(expected - paid)} still outstanding</span>
          </div>

          {students > 0 && (
            <div className="d-flex flex-column gap-2 mt-auto">
              <div className="sss-resit__dots" role="img" aria-label={`${settled} of ${students} students have paid their resit fees in full`}>
                {Array.from({ length: dots }, (_, index) => (
                  <span key={index} className={index < filled ? "is-paid" : ""} />
                ))}
              </div>
              <span className="sss-resit__hero-muted">
                <strong>{grouped.format(settled)}</strong> of {grouped.format(students)} students paid in full
                {perDot > 1 && ` · 1 dot = ${perDot} students`}
              </span>
            </div>
          )}
        </>
      )}
    </section>
  );
}

/** Resits per level as one strip: each level a block as wide as its count. */
function ResitsByLevel() {
  const TITLE = "Resits by Level";
  const { data, isLoading, error } = useResitsByLevel();

  const { levels, total } = useMemo(() => {
    const list = (Array.isArray(data?.data) ? data.data : []).map((item) => ({
      key: item?.level_id ?? item?.level,
      label: item?.level_name ?? `Level ${item?.level ?? "—"}`,
      count: toNumber(item?.total_resits),
    }));
    const ranked = [...list].sort((a, b) => b.count - a.count);
    list.forEach((level) => {
      const shade = LEVEL_SHADES[Math.min(ranked.indexOf(level), LEVEL_SHADES.length - 1)];
      level.background = `var(${shade})`;
      level.light = shade === "--primary-color-300"; // the light block takes dark text
    });
    return { levels: list.filter((level) => level.count > 0), total: list.reduce((sum, level) => sum + level.count, 0) };
  }, [data]);

  if (isLoading) return <PanelSkeleton height="6rem" />;
  if (error) return <PanelError title={TITLE} />;

  return (
    <DashboardPanel title={TITLE} aside={<span className="font-size-xs text-iron-500 text-nowrap">{grouped.format(total)} in total</span>}>
      {total === 0 ? (
        <Empty>No resits this year.</Empty>
      ) : (
        <ul className="sss-resit__strip list-unstyled m-0">
          {levels.map((level) => {
            const share = percent(level.count, total);
            return (
              <li
                key={level.key}
                className={`sss-resit__block ${level.light ? "sss-resit__block--light" : ""}`}
                style={{ flexGrow: level.count, background: level.background }}
                title={`${level.label}: ${level.count} resits (${formatPercent(share)})`}
              >
                {/* The block is a size container: when narrow, the count stacks over the label. */}
                <span className="sss-resit__block-inner">
                  <span className="sss-resit__block-count">{grouped.format(level.count)}</span>
                  <span className="sss-resit__block-label">{level.label}</span>
                  <span className="sss-resit__block-share">
                    {Math.round(share)}%<span className="sss-resit__block-share-text"> of resits</span>
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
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

  if (isLoading) return <PanelSkeleton height="13rem" />;
  if (error) return <PanelError title={TITLE} />;

  return (
    <DashboardPanel
      title={TITLE}
      aside={
        <div className="d-flex flex-wrap justify-content-end gap-2">
          <LegendDot color={PAID_COLOR} label="Paid" />
          <LegendDot color={owedColor} label="Owed" />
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
            { key: "outstanding", label: "Owed", color: owedColor },
          ]}
          height={CHART_HEIGHT_PX}
          legend={false}
          maxBarWidth={36}
          yTicks={4}
          formatValue={money.full}
          formatY={money.short}
          emptyText="No resit fees billed yet"
          ariaLabel="Resit fees paid and owed by level"
        />
      </div>
    </DashboardPanel>
  );
}

/** The five courses with the most resits, ranked, the count in a pill. */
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

  if (isLoading) return <PanelSkeleton height="13rem" />;
  if (error) return <PanelError title={TITLE} />;
  const strong = darkMode ? "text-iron-100" : "text-iron-800";

  return (
    <DashboardPanel title={TITLE} aside={<span className="font-size-xs text-iron-500 text-nowrap">Top 5</span>}>
      {courses.length === 0 ? (
        <Empty>No resits this year.</Empty>
      ) : (
        <ol className="sss-resit__courses list-unstyled m-0">
          {courses.map((course, index) => (
            <li key={course.key} className={`sss-resit__course ${index === 0 ? "is-top" : ""}`}>
              <span className="sss-resit__rank" aria-hidden="true">{index + 1}</span>
              <span className="d-flex flex-column" style={{ minWidth: 0 }}>
                <span className={`font-size-sm fw-medium text-truncate ${strong}`} title={course.title}>
                  {course.title}
                </span>
                <span className="font-size-xs text-iron-500 text-truncate">
                  {course.code}
                  {course.level ? ` · Level ${course.level}` : ""}
                </span>
              </span>
              <span className="sss-resit__count">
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

function Empty({ children }) {
  return <div className="d-flex align-items-center justify-content-center h-100 py-4 text-center font-size-sm text-iron-500">{children}</div>;
}
