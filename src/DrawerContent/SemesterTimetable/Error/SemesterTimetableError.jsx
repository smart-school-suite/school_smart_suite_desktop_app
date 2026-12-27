import NumberFlow from "@number-flow/react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  CircleAlert,
  Clock,
  CircleCheckBig,
  ExternalLink,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { useApplySemesterTimetableSolutions } from "../../../hooks/semesterTimetable/useApplySolutionSemesterTimetable";
import { useGetSemesterTimetableSolutions } from "../../../hooks/semesterTimetable/useGetSemesterTimetableSolutions";
import { setTimetableVersion } from "../../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  allProblems,
  apiError,
  canApplyOption,
  changeKinds,
  claimedIssueIds,
  findOption,
  overallStatus,
  overlapsClaimed,
  problemSeverity,
  pruneSelection,
  recommendedOption,
  toApplyPayload,
} from "./resolutionModel";

import {
  describeConnected,
  describeProblem,
  ENTITY_ICONS,
  ENTITY_LABELS,
  fixesText,
  friendly,
  groupOptions,
  matchesQuery,
  sharedCause,
  tidySpan,
  wordOption,
} from "./solutionWording";

import Button from "../../../components/Buttons/Button";
import SearchInput from "../../../components/FormComponents/InputComponents/SearchInput";
import T, { tr } from "../../../i18n/T";

const EASE = [0.32, 0.72, 0, 1];
const fade = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: EASE } },
  exit: { opacity: 0, transition: { duration: 0.12 } },
};
const collapse = {
  initial: { height: 0, opacity: 0 },
  animate: { height: "auto", opacity: 1, transition: { duration: 0.22, ease: EASE } },
  exit: { height: 0, opacity: 0, transition: { duration: 0.16, ease: EASE } },
};
const viewStyle = { display: "flex", flexDirection: "column", flex: 1, minHeight: 0 };
const spinner = (size) => ({ width: size, height: size, flexShrink: 0 });
// Expanded content lines up with the row title (icon 16px + gap 0.5rem).
const INDENT = { paddingLeft: "1.5rem" };
// Selectable rows start 0.5rem left of the text column, so their radio sits on
// it and only the hover and selected fill reaches into the gutter. Left only:
// overflowing on the right would let focus scroll the clipped body sideways.
const BLEED = { marginLeft: "-0.5rem" };

// Text colours that have dark-theme versions in global.css.
const TONE_TEXT = {
  danger: "text-red-700",
  warn: "text-old-lace-700",
  success: "text-fern-700",
  muted: "text-iron-500",
};

/**
 * Drawer: review the problems of a semester timetable version, pick one
 * solution per problem and apply them. Applying creates and generates a new
 * version (POST .../solutions/apply { solution_ids }); this version stays.
 */
function SemesterTimetableError({ handleClose }) {
  const dispatch = useDispatch();
  const version = useSelector((state) => state.semesterTimetable.timetableVersion);
  const query = useGetSemesterTimetableSolutions(version?.id);
  const apply = useApplySemesterTimetableSolutions();
  return (
    <TimetableResolution
      version={version}
      query={query}
      apply={apply}
      onOpenVersion={(newVersion) => dispatch(setTimetableVersion(newVersion))}
      handleClose={handleClose}
    />
  );
}

export default SemesterTimetableError;

/**
 * The drawer itself, shared by the semester and exam timetables. `query` is
 * the solutions query of the version, `apply` the apply-solutions mutation,
 * and `normalize` turns another timetable's response into the semester shape
 * ({ summary, days[{ day, day_label, problems[] }], setup_problems[] }).
 */
const SEMESTER_COPY = {
  get searchPlaceholder() { return tr("Search teachers, courses or problems…"); },
  get searchHint() { return tr("Try a teacher, course, hall or problem name."); },
};

export function TimetableResolution({ version, query, apply, onOpenVersion, handleClose, normalize, copy = SEMESTER_COPY }) {
  const versionId = version?.id;
  const { data, isLoading, isFetching, error, refetch } = query;
  const insight = useMemo(() => (normalize ? normalize(data?.data) : data?.data), [data, normalize]);
  const days = useMemo(() => insight?.days ?? [], [insight]);
  const problems = useMemo(() => allProblems(days), [days]);
  const setupProblems = insight?.setup_problems ?? [];

  const [selection, setSelection] = useState({});
  const [dayFilter, setDayFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("review"); // review | confirm | result
  // One problem open at a time.
  const [openId, setOpenId] = useState(null);
  const autoOpened = useRef(false);

  // Keep selections valid when solutions are refetched.
  useEffect(() => {
    setSelection((current) => pruneSelection(current, problems));
  }, [problems]);

  // Open the first problem once, so the drawer starts with something to act on.
  useEffect(() => {
    if (autoOpened.current || !problems.length) return;
    autoOpened.current = true;
    setOpenId(problems[0].id);
  }, [problems]);

  const selectedCount = problems.filter((p) => selection[p.id]).length;
  const solvableCount = problems.filter((p) => (p.options ?? []).some(canApplyOption)).length;

  const selectOption = (problem, option) => {
    apply.reset();
    setSelection((current) => {
      if (current[problem.id] === option.id) {
        const { [problem.id]: _removed, ...rest } = current;
        return rest;
      }
      return { ...current, [problem.id]: option.id };
    });
  };

  const selectRecommended = () => {
    apply.reset();
    setSelection((current) => {
      const next = { ...current };
      problems.forEach((problem) => {
        if (next[problem.id]) return;
        const option = recommendedOption(problem);
        if (option && !overlapsClaimed(option, claimedIssueIds(next, problems, problem.id))) {
          next[problem.id] = option.id;
        }
      });
      return next;
    });
  };

  const submit = () => {
    const solutionIds = toApplyPayload(selection, problems);
    if (!solutionIds.length || !versionId) return;
    apply.mutate({ versionId, solutionIds }, { onSuccess: () => setView("result") });
  };

  if (!versionId) {
    return (
      <EmptyState
        icon={CircleAlert}
        title={tr("No version selected")}
        description={tr("Pick a timetable version to see its problems and solutions.")}
      />
    );
  }
  if (isLoading) return <LoadingState />;
  if (error) {
    const { title, description } = apiError(error);
    return (
      <EmptyState icon={CircleAlert} tone="danger" title={title} description={description}>
        <Button variant="secondary" size="sm" onClick={() => refetch()}>
          <T>Try again</T>
        </Button>
      </EmptyState>
    );
  }

  // Search narrows each day's problems; the day tabs keep every day (with its
  // match count) so the selected day never changes under the user.
  const matchedDays = search.trim()
    ? days.map((day) => ({ ...day, problems: (day.problems ?? []).filter((problem) => matchesQuery(problem, search)) }))
    : days;
  const visibleDays = matchedDays.filter(
    (day) => (dayFilter === "all" || day.day === dayFilter) && day.problems?.length,
  );

  return (
    <AnimatePresence mode="wait" initial={false}>
      {view === "review" && (
        <motion.div key="review" style={viewStyle} {...fade}>
          <div className="drawer-content position-relative font-size-sm">
            <SummaryHeader insight={insight} version={version} isFetching={isFetching} problems={problems} />
            {setupProblems.length > 0 && <SetupProblems problems={setupProblems} onNavigate={handleClose} />}
            {problems.length > 0 && (
              <>
                <Toolbar
                  days={matchedDays}
                  dayFilter={dayFilter}
                  onDayFilter={setDayFilter}
                  canRecommend={selectedCount < solvableCount}
                  onRecommend={selectRecommended}
                  query={search}
                  onQuery={setSearch}
                  searchPlaceholder={copy.searchPlaceholder}
                />
                <div className="d-flex flex-column gap-3 px-2 pt-1 pb-3">
                  {visibleDays.length === 0 && (
                    <div className="d-flex flex-column align-items-start gap-1 py-3">
                      <span className="fw-medium">{tr("No problems match “{{query}}”", { query: search.trim() })}</span>
                      <span className="font-size-xs text-iron-500">
                        {dayFilter !== "all" && matchedDays.some((day) => day.problems?.length)
                          ? tr("Other days have matches. Choose All to see them.")
                          : copy.searchHint}
                      </span>
                      <Button variant="link" size="sm" className="px-0 font-size-xs" onClick={() => setSearch("")}>
                        <T>Clear search</T>
                      </Button>
                    </div>
                  )}
                  {visibleDays.map((day) => (
                    <section key={day.day} aria-label={day.day_label}>
                      {dayFilter === "all" && (
                        <h3 className="m-0 pb-1 font-size-xs fw-semibold text-uppercase text-iron-500" style={{ letterSpacing: "0.04em" }}>
                          {day.day_label}
                        </h3>
                      )}
                      {day.problems.map((problem, index) => (
                        <ProblemRow
                          key={problem.id}
                          problem={problem}
                          first={index === 0}
                          allProblems={problems}
                          selection={selection}
                          open={openId === problem.id}
                          onToggle={() => setOpenId((current) => (current === problem.id ? null : problem.id))}
                          onSelect={(option) => selectOption(problem, option)}
                        />
                      ))}
                    </section>
                  ))}
                </div>
              </>
            )}
            {problems.length === 0 && setupProblems.length === 0 && overallStatus(insight).label === "Ready" && (
              <EmptyState icon={CircleCheckBig} tone="success" title={tr("Nothing to fix")} />
            )}
          </div>
          <ActionBar
            selectedCount={selectedCount}
            total={problems.length}
            onClear={() => setSelection({})}
            onCancel={handleClose}
            onContinue={() => setView("confirm")}
          />
        </motion.div>
      )}

      {view === "confirm" && (
        <motion.div key="confirm" style={viewStyle} {...fade}>
          <ConfirmView
            version={insight?.version ?? version}
            problems={problems}
            selection={selection}
            apply={apply}
            onBack={() => {
              apply.reset();
              setView("review");
            }}
            onApply={submit}
          />
        </motion.div>
      )}

      {view === "result" && apply.data && (
        <motion.div key="result" style={viewStyle} {...fade}>
          <ResultView result={apply.data.data} onClose={handleClose} onOpenVersion={onOpenVersion} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

/** Short facts on one line, separated by middots. Falsy items are skipped. */
function Meta({ items, className = "", style }) {
  const shown = items.filter(Boolean);
  if (!shown.length) return null;
  return (
    <span className={`d-block font-size-xs text-iron-500 ${className}`} style={style}>
      {shown.map((item, index) => (
        <Fragment key={index}>
          {index > 0 && <span aria-hidden="true"> · </span>}
          {item}
        </Fragment>
      ))}
    </span>
  );
}

/**
 * Holds an icon or control at the height of one line of the text beside it,
 * so it centres on that first line whatever the font size.
 */
/**
 * The line between icon-led rows. It starts where their text starts, so the
 * icons stand free in the gutter. `as="li"` inside lists.
 */
function RowDivider({ as: Tag = "div" }) {
  return <Tag className="border-top" style={{ marginLeft: INDENT.paddingLeft }} aria-hidden="true" role="presentation" />;
}

function Lead({ children, className = "" }) {
  return (
    <span
      className={`d-inline-flex align-items-center justify-content-center flex-shrink-0 ${className}`}
      style={{ height: "1.5em", minWidth: "1rem" }}
      aria-hidden="true"
    >
      {children}
    </span>
  );
}

/** The small grey heading every block in the drawer uses. */
function Label({ children }) {
  return <span className="font-size-xs fw-medium text-iron-500">{children}</span>;
}

function Footer({ children }) {
  return (
    <div className="drawer-footer font-size-sm border-top p-2 justify-content-between">{children}</div>
  );
}

/* ------------------------------------------------------------------ */
/* Summary                                                             */
/* ------------------------------------------------------------------ */

function SummaryHeader({ insight, version, isFetching, problems = [] }) {
  const summary = insight?.summary ?? {};
  const status = overallStatus(insight);
  const blocking = summary.blocking_count ?? 0;
  const warnings = summary.warning_count ?? 0;
  // Warnings count issues (one per request not honoured); problems group
  // connected issues, which is what the day tabs count.
  // The status and counts already say what must be fixed; only "Usable" needs a word more.
  const message =
    status.label === "Usable" ? tr("Your timetable is usable, but some scheduling requests were not honoured.") : null;

  return (
    <header className="d-flex flex-column px-2 pt-2" style={{ lineHeight: 1.35 }}>
      <span className="font-size-xs text-iron-500 d-flex align-items-center gap-2">
        {insight?.version?.label ?? version?.label ?? tr("Timetable version")}
        {isFetching && <span className="spinner-border text-iron-400" style={spinner("0.6rem")} aria-label={tr("Refreshing")} />}
      </span>
      <div className="d-flex align-items-baseline flex-wrap column-gap-2">
        <span className={`fw-semibold ${TONE_TEXT[status.tone]}`} style={{ fontSize: "1rem" }}>
          {status.label}
        </span>
        {(blocking > 0 || warnings > 0) && (
          <Meta
            className="tabular-nums"
            items={[
              `${blocking} blocking`,
              `${warnings} ${warnings === 1 ? "warning" : "warnings"}`,
              problems.length > 0 && `${problems.length} ${problems.length === 1 ? "problem" : "problems"}`,
            ]}
          />
        )}
      </div>
      {message && <p className="m-0 font-size-xs text-iron-600" style={{ maxWidth: "36rem" }}>{message}</p>}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Setup problems (version status "failed")                            */
/* ------------------------------------------------------------------ */

export function SetupProblems({ problems, onNavigate }) {
  const navigate = useNavigate();
  return (
    <div className="d-flex flex-column px-2 pb-2">
      <Label>Fix in your school setup first · {problems.length}</Label>
      {problems.map((problem, index) => (
        <Fragment key={problem.id}>
        {index > 0 && <RowDivider />}
        <div className="d-flex align-items-start gap-2 py-2">
          <Lead><Wrench size={16} className="text-red-700" /></Lead>
          <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
            <span className="fw-medium">{problem.title}</span>
            {problem.reasons?.map((reason) => (
              <span key={reason} className="font-size-xs text-iron-600">{reason}</span>
            ))}
          </div>
          {problem.fix_in && (
            <Button
              variant="link"
              size="sm"
              iconRight={ExternalLink}
              onClick={() => {
                onNavigate?.();
                navigate(problem.fix_in);
              }}
            >
              <T>Fix</T>
            </Button>
          )}
        </div>
        </Fragment>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Toolbar: day filter + recommended                                   */
/* ------------------------------------------------------------------ */


/**
 * Sticky navigation for the issue list: day tabs, search and Select
 * recommended. It sticks to the top of the drawer's scroll area (directly
 * under the drawer header, which sits outside it) while the summary scrolls
 * away. A hairline appears only once it is stuck, so nothing shifts.
 */
function Toolbar({ days, dayFilter, onDayFilter, canRecommend, onRecommend, query, onQuery, searchPlaceholder }) {
  const ref = useRef(null);
  const sentinel = useRef(null);
  const searchButton = useRef(null);
  const [stuck, setStuck] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const showSearch = searchOpen || Boolean(query);
  const searchId = "tr-problem-search";

  const total = days.reduce((sum, d) => sum + (d.problems?.length ?? 0), 0);
  const tabs = [{ day: "all", day_label: "All", count: total }, ...days.map((d) => ({ ...d, count: d.problems?.length ?? 0 }))];

  // Stuck once the sentinel above the toolbar has scrolled out of the drawer.
  useEffect(() => {
    const scroller = ref.current?.parentElement;
    if (!scroller || !sentinel.current) return undefined;
    const observer = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting), { root: scroller });
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, []);

  // Keep focused and scrolled-to rows clear of the toolbar, whatever its height.
  useEffect(() => {
    const scroller = ref.current?.parentElement;
    if (!scroller || !ref.current) return undefined;
    const resize = new ResizeObserver(() => {
      scroller.style.scrollPaddingTop = `${ref.current.offsetHeight + 8}px`;
    });
    resize.observe(ref.current);
    return () => {
      resize.disconnect();
      scroller.style.scrollPaddingTop = "";
    };
  }, []);

  const closeSearch = () => {
    onQuery("");
    setSearchOpen(false);
    requestAnimationFrame(() => searchButton.current?.focus());
  };

  const searchToggle = (
    <button
      ref={searchButton}
      type="button"
      className={`d-inline-flex align-items-center justify-content-center border-none rounded-2 flex-shrink-0 ${
        showSearch ? "bg-iron-100 text-iron-700" : "bg-none text-iron-500 hover-bg-iron-50"
      }`}
      style={{ width: "1.75rem", height: "1.75rem" }}
      onClick={() => (showSearch ? closeSearch() : setSearchOpen(true))}
      aria-label={showSearch ? tr("Close search") : tr("Search problems")}
      aria-controls={searchId}
      aria-expanded={showSearch}
      title={showSearch ? tr("Close search") : tr("Search problems")}
    >
      <Search size={15} aria-hidden="true" />
    </button>
  );

  return (
    <>
      <div ref={sentinel} aria-hidden="true" style={{ height: 1, marginBottom: -1 }} />
      <div
        ref={ref}
        className="sticky-top bg-white d-flex flex-column px-2 py-2"
        // Always 1px so sticking never shifts content; coloured only once stuck.
        style={{ borderBottom: `1px solid ${stuck ? "var(--bs-border-color)" : "transparent"}` }}
      >
        {/* Tabs on the left, actions at the end of the same row. The tabs scroll
            sideways inside their own track, so more days never push the actions. */}
        <div className="d-flex align-items-center gap-2" style={{ minWidth: 0 }}>
          <div
            className="d-flex gap-1 bg-iron-100 rounded-3 p-1 over-flow-x-auto"
            role="tablist"
            aria-label={tr("Filter problems by day")}
            style={{ flex: "0 1 auto", minWidth: 0 }}
          >
            {tabs.map((tab) => {
              const active = dayFilter === tab.day;
              return (
                <button
                  key={tab.day}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onDayFilter(tab.day)}
                  title={`${tab.count} ${tab.count === 1 ? "problem" : "problems"}`}
                  className={`position-relative border-none bg-none rounded-2 font-size-sm text-nowrap ${active ? "fw-medium" : "text-iron-500"}`}
                  style={{ height: "1.75rem", paddingInline: "0.625rem" }}
                >
                  {active && (
                    <motion.span
                      layoutId="tr-day-pill"
                      className="position-absolute top-0 start-0 w-100 h-100 bg-white rounded-2 shadow-sm"
                      transition={{ duration: 0.22, ease: EASE }}
                    />
                  )}
                  <span className="position-relative d-inline-flex align-items-baseline" style={{ gap: "0.375rem" }}>
                    {tab.day_label}
                    <span className={`font-size-xs tabular-nums ${active ? "text-iron-500" : "text-iron-400"}`}>{tab.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="d-flex align-items-center gap-1 ms-auto flex-shrink-0">
            {searchToggle}
            <Button
              variant="link"
              size="sm"
              icon={Sparkles}
              className="flex-shrink-0 font-size-xs"
              disabled={!canRecommend}
              onClick={onRecommend}
              title={tr("Select the recommended solution for every problem that has none. Nothing is applied until you review and confirm.")}
            >
              <T>Select recommended</T>
            </Button>
          </div>
        </div>

        {/* Search opens below the tabs. Its spacing lives inside the animated
            block, so opening and closing never jumps. */}
        <AnimatePresence initial={false}>
          {showSearch && (
            // The field fills the row; the 0.25rem bleed keeps its focus ring
            // clear of the clipping the open/close motion needs.
            <motion.div key="search" {...collapse} className="overflow-hidden" style={{ margin: "0 -0.25rem -0.25rem" }}>
              <div
                className="pt-2"
                style={{ padding: "0 0.25rem 0.25rem" }}
                // Escape here is the search's own: the first clears the text,
                // the next folds the field back into the icon. The drawer stays open.
                data-drawer-escape="local"
                onKeyDown={(event) => {
                  if (event.key === "Escape" && !query) {
                    event.stopPropagation();
                    closeSearch();
                  }
                }}
              >
                <SearchInput
                  id={searchId}
                  size="sm"
                  value={query}
                  onChange={onQuery}
                  placeholder={searchPlaceholder}
                  enableShortcut={false}
                  autoFocus={searchOpen && !query}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Problem rows                                                        */
/* ------------------------------------------------------------------ */

// Tints for values and tags that break a rule, by how serious the problem is.
const TONE = {
  blocking: { text: "text-red-700", tag: "bg-red-50 text-red-700" },
  warning: { text: "text-old-lace-700", tag: "bg-old-lace-50 text-old-lace-700" },
};
const PILL = { paddingInline: "0.375rem" };

/**
 * One line that tells problems apart while they are collapsed: who and when,
 * or the constraint's figures when nobody in particular is affected.
 */
const summaryOf = (model, problem) => {
  const { conflict, causes, shared, rows } = model;
  if (conflict?.clash) return [conflict.subject, conflict.slot && tidySpan(conflict.slot)];
  if (conflict?.cause?.kind === "school_hours") return [conflict.cause.constraint];
  const names = [...shared, ...rows.flatMap((row) => row.entities), ...causes.map((fact) => fact.entity)]
    .filter(Boolean)
    .map((item) => item.name);
  const time = (problem.issues?.length ?? 0) === 1 ? rows[0]?.time : null;
  const facts = [...new Set(names)].slice(0, 3).concat(time ?? []);
  if (facts.length) return facts;
  return (causes[0]?.values ?? []).map((value) => [value.label, value.value].filter(Boolean).join(" "));
};

function ProblemRow({ problem, first, allProblems, selection, open, onToggle, onSelect }) {
  const severity = problemSeverity(problem) === "blocking" ? "blocking" : "warning";
  const blocking = severity === "blocking";
  const selected = findOption(problem, selection[problem.id]);
  const issues = problem.issues ?? [];
  const claimed = useMemo(
    () => claimedIssueIds(selection, allProblems, problem.id),
    [selection, allProblems, problem.id],
  );
  const model = useMemo(() => describeProblem(problem), [problem]);
  const cause = useMemo(() => sharedCause(problem), [problem]);
  const chosen = selected ? wordOption(selected, cause) : null;
  const StatusIcon = selected ? CircleCheckBig : blocking ? TriangleAlert : CircleAlert;
  const statusClass = selected ? "text-fern-600" : blocking ? "text-red-700" : "text-old-lace-600";
  const bodyId = `tr-problem-${problem.id}`;

  return (
    <div>
      {!first && <RowDivider />}
      <button
        type="button"
        className="d-flex align-items-start gap-2 w-100 border-none bg-none text-start py-2 px-0"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={bodyId}
      >
        <Lead><StatusIcon size={16} className={statusClass} /></Lead>
        {(selected || !blocking) && (
          <span className="visually-hidden">{selected ? tr("Solution selected.") : tr("Warning.")}</span>
        )}
        <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <span className="fw-medium">{model.heading}</span>
          {chosen ? (
            <span className="font-size-xs text-fern-700 text-truncate">
              {chosen.decision}
              {chosen.consequence && chosen.consequence !== chosen.decision ? ` · ${chosen.consequence}` : ""}
            </span>
          ) : (
            // Open, the body shows all of this; don't say it twice.
            !open && <Meta items={summaryOf(model, problem)} />
          )}
        </span>
        {blocking && !selected && (
          <Lead>
            <span className={`font-size-xs fw-medium rounded-pill ${TONE.blocking.tag}`} style={PILL}><T>Blocking</T></span>
          </Lead>
        )}
        <Lead className="text-iron-400">
          <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2, ease: EASE }} className="d-inline-flex">
            <ChevronDown size={15} />
          </motion.span>
        </Lead>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div key="body" id={bodyId} {...collapse} className="overflow-hidden">
            <div className="d-flex flex-column pt-1 pb-3" style={INDENT}>
              <ProblemDetails model={model} issues={issues} tone={TONE[severity]} />
              <SolutionList problem={problem} cause={cause} selected={selected} claimed={claimed} onSelect={onSelect} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** A lock that says what it means on hover and to screen readers. */
function LockMark() {
  return (
    <span className="d-inline-flex text-iron-500" title={tr("Locked: only what is around it can change")}>
      <Lock size={12} aria-hidden="true" />
      <span className="visually-hidden"><T>Locked</T></span>
    </span>
  );
}

/**
 * A constraint as a line of figures: icon, whose it is, what it is and its
 * values, e.g. "Roland Tabi  Daily hours  Limit 1h  Assigned 2h". Values that
 * break the rule take the problem's tone. Unknown reasons stay a sentence.
 */
function FactLine({ fact, tone, small = false }) {
  const Icon = fact.icon ?? CircleAlert;
  return (
    <div className={`d-flex align-items-start gap-2 ${small ? "font-size-xs" : ""}`}>
      <Lead className="text-iron-500"><Icon size={small ? 12 : 14} /></Lead>
      {fact.plain ? (
        <span className="text-iron-600">{fact.plain}</span>
      ) : (
        <span className="d-flex flex-wrap align-items-baseline column-gap-2" style={{ minWidth: 0 }}>
          {fact.entity && <span className="fw-medium">{fact.entity.name}</span>}
          {fact.label && <span className="text-iron-500">{fact.label}</span>}
          {fact.values.map((value, index) => (
            <span key={index} className="text-nowrap">
              {value.label && <span className="text-iron-500">{value.label} </span>}
              <span className={`fw-semibold tabular-nums ${value.over ? tone.text : ""}`}>{value.value}</span>
            </span>
          ))}
          {fact.locked && <LockMark />}
          {fact.note && <span className="font-size-xs text-iron-500">{fact.note}</span>}
        </span>
      )}
    </div>
  );
}

/** Teachers, courses and halls, each behind its own icon. */
function Entities({ items, className = "" }) {
  if (!items.length) return null;
  return (
    <span className={`d-flex flex-wrap column-gap-2 font-size-xs text-iron-500 ${className}`}>
      {items.map((item) => {
        const Icon = ENTITY_ICONS[item.type] ?? CircleAlert;
        return (
          <span key={`${item.type}-${item.name}`} className="d-inline-flex align-items-center gap-1" style={{ minWidth: 0 }}>
            <Icon size={11} aria-hidden="true" />
            <span className="visually-hidden">{tr(ENTITY_LABELS[item.type] ?? "")}</span>
            {item.name}
          </span>
        );
      })}
    </span>
  );
}

/**
 * What went wrong, in three parts: the constraint behind it (stated once),
 * anyone every affected request shares (named once), then one row per
 * affected request with its time and how it relates to the constraint. The
 * scheduler's own sentences stay behind "View scheduler diagnostics".
 */
function ProblemDetails({ model, issues, tone }) {
  const { causes, shared, rows } = model;
  const above = causes.length > 0 || shared.length > 0;
  return (
    <div className="d-flex flex-column">
      {above && (
        <div className="d-flex flex-column gap-1 pb-2">
          {causes.map((fact, index) => (
            <FactLine key={index} fact={fact} tone={tone} />
          ))}
          {shared.map((item) => {
            const Icon = ENTITY_ICONS[item.type] ?? CircleAlert;
            return (
              <div key={`${item.type}-${item.name}`} className="d-flex align-items-start gap-2">
                <Lead className="text-iron-500"><Icon size={14} /></Lead>
                <span className="d-flex flex-wrap align-items-baseline column-gap-2">
                  <span className="text-iron-500">{tr(ENTITY_LABELS[item.type] ?? "")}</span>
                  <span className="fw-medium">{item.name}</span>
                </span>
              </div>
            );
          })}
        </div>
      )}
      {rows.length > 0 && (
        <ul className="list-unstyled m-0 p-0" aria-label={tr("Affected")}>
          {rows.map((row, index) => {
            const Icon = row.kind?.icon ?? CircleAlert;
            return (
              <Fragment key={row.issue.id}>
              {(above || index > 0) && <RowDivider as="li" />}
              <li className="d-flex align-items-start gap-2 py-2">
                <Lead className="text-iron-500"><Icon size={14} /></Lead>
                <div className="d-flex flex-column flex-grow-1 gap-1" style={{ minWidth: 0 }}>
                  <span className="d-inline-flex align-items-center gap-1">
                    <span className="fw-medium">{row.kind?.label ?? friendly(row.issue.title)}</span>
                    {row.locked && <LockMark />}
                  </span>
                  <Entities items={row.entities} />
                  {row.facts.map((fact, factIndex) => (
                    <FactLine key={factIndex} fact={fact} tone={tone} small />
                  ))}
                </div>
                {(row.time || row.tag) && (
                  <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0 text-end">
                    {row.time && <span className="fw-semibold tabular-nums">{row.time}</span>}
                    {row.tag && (
                      <span className={`font-size-xs fw-medium rounded-pill text-nowrap ${tone.tag}`} style={PILL}>{row.tag}</span>
                    )}
                  </div>
                )}
              </li>
              </Fragment>
            );
          })}
        </ul>
      )}
      {issues.some((issue) => issue.reasons?.length) && (
        <div className={rows.length ? "pt-1" : ""}>
          <Diagnostics issues={issues} />
        </div>
      )}
    </div>
  );
}

/** The scheduler's own diagnostics for each issue, behind a quiet disclosure. */
function Diagnostics({ issues }) {
  const [showDetails, setShowDetails] = useState(false);
  return (
    <div className="d-flex flex-column gap-1">
      <button
        type="button"
        className="align-self-start d-inline-flex align-items-center gap-1 border-none bg-none p-0 font-size-xs text-iron-500"
        onClick={() => setShowDetails((value) => !value)}
        aria-expanded={showDetails}
      >
        {showDetails ? tr("Hide scheduler diagnostics") : tr("View scheduler diagnostics")}
        <motion.span animate={{ rotate: showDetails ? 180 : 0 }} transition={{ duration: 0.18 }} className="d-inline-flex">
          <ChevronDown size={12} aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {showDetails && (
          <motion.ul key="details" {...collapse} className="overflow-hidden list-unstyled m-0 p-0 d-flex flex-column gap-2 font-size-xs text-iron-600">
            {issues.map((issue) => (
              <li key={issue.id} className="d-flex flex-column">
                {issue.title && <span className="fw-medium">{friendly(issue.title)}</span>}
                {issue.reasons?.map((reason) => (
                  <span key={reason}>{reason}</span>
                ))}
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Options                                                             */
/* ------------------------------------------------------------------ */

// Room around each option: dividers alone separate them, so give them air.
const OPTION_PAD = { paddingTop: "0.75rem", paddingBottom: "0.75rem" };
// An option's text starts past its row padding (0.5rem), radio (1rem) and gap (0.5rem).
const OPTION_DIVIDER = { marginLeft: "2rem" };

/**
 * The solutions, set apart from the problem by one divider. Options that share
 * a decision ("Keep free period") are grouped under it, each then led by what
 * it changes, so variants differ at a glance.
 */
function SolutionList({ problem, cause, selected, claimed, onSelect }) {
  const options = problem.options ?? [];
  const { grouped, byConsequence, groups } = useMemo(() => groupOptions(options, cause), [options, cause]);

  return (
    <section className="d-flex flex-column gap-2 border-top mt-3 pt-3" aria-label={tr("Solutions for {{title}}", { title: problem.title })}>
      <div className="d-flex align-items-baseline justify-content-between gap-2">
        <span className="fw-semibold">{options.length ? tr("Choose a solution") : tr("No automatic solution")}</span>
        {options.length > 1 && (
          <span className="font-size-xs text-iron-500 tabular-nums">{tr("{{count}} options", { count: options.length })}</span>
        )}
      </div>
      {options.length === 0 ? (
        <span className="text-iron-600"><T>Adjust the related constraints manually, then generate again.</T></span>
      ) : (
        <div className="d-flex flex-column gap-3" style={BLEED} role="radiogroup" aria-label={tr("Solutions for {{title}}", { title: problem.title })}>
          {groups.map((group) => (
            <div
              key={group.decision ?? "all"}
              className="d-flex flex-column"
              role={grouped ? "group" : undefined}
              aria-label={grouped ? group.decision : undefined}
            >
              {/* A heading only over variants; a lone option names its own decision. */}
              {grouped && group.entries.length > 1 && (
                <span className="font-size-xs fw-medium text-iron-500 px-2">{group.decision}</span>
              )}
              {group.entries.map(({ option, decision, consequence, steps }, index) => {
                const variant = byConsequence || (grouped && group.entries.length > 1);
                const previous = group.entries[index - 1]?.option;
                return (
                  <Fragment key={option.id}>
                    {/* Hairline between options, from their text (past the radio); none next to the selected fill. */}
                    {index > 0 && selected?.id !== option.id && selected?.id !== previous?.id && (
                      <div className="border-top" style={OPTION_DIVIDER} aria-hidden="true" />
                    )}
                    {index > 0 && (selected?.id === option.id || selected?.id === previous?.id) && (
                      <div style={{ height: 1 }} aria-hidden="true" />
                    )}
                    <OptionRow
                      option={option}
                      title={variant ? consequence || decision : decision}
                      detail={variant ? null : consequence}
                      steps={steps}
                      selected={selected?.id === option.id}
                      conflict={selected?.id !== option.id && overlapsClaimed(option, claimed)}
                      onSelect={() => onSelect(option)}
                    />
                  </Fragment>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function OptionRow({ option, title, detail, steps: worded, selected, conflict, onSelect }) {
  const [showSteps, setShowSteps] = useState(false);
  const applicable = canApplyOption(option);
  const disabled = !applicable || conflict;
  const steps = worded ?? option.steps ?? [];
  const fixes = fixesText(option.fixes);

  const onKeyDown = (event) => {
    if (event.target !== event.currentTarget) return;
    if (!disabled && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      onSelect();
    }
  };

  return (
    <div
      role="radio"
      aria-checked={selected}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      onKeyDown={onKeyDown}
      onClick={() => !disabled && onSelect()}
      style={OPTION_PAD}
      className={`px-2 rounded-3 transition-all duration-200 ${
        selected ? "bg-primary-50" : disabled ? "cursor-not-allowed" : "cursor-pointer hover-bg-iron-50"
      }`}
    >
      <div className="d-flex align-items-start gap-2">
        <Lead>
          <input
            type="radio"
            className="form-check-input m-0 pe-none"
            checked={selected}
            disabled={disabled}
            readOnly
            tabIndex={-1}
          />
        </Lead>
        <div className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
          <div className={disabled ? "opacity-50" : ""}>
            <div className="d-flex align-items-baseline flex-wrap column-gap-2">
              <span className={`fw-medium ${selected ? "color-primary" : ""}`}>{title}</span>
              {/* A quiet outline, so it informs without competing with the title or the selection. */}
              {option.recommended && applicable && (
                <span className="font-size-xs text-iron-600 text-nowrap border rounded-pill" style={{ paddingInline: "0.375rem" }}>
                  <T>Recommended</T>
                </span>
              )}
            </div>
            {detail && detail !== title && <span className="d-block text-iron-600">{detail}</span>}
            <Meta
              className="mt-1"
              items={[
                fixes && <span className={option.fixes?.all ? "text-fern-700" : "text-old-lace-700"}>{fixes}</span>,
                option.effort?.label,
                option.checked === true && (
                  <span className="text-fern-700" title={tr("Passed the scheduler's validation when re-run with this change")}>
                    <ShieldCheck size={11} style={{ verticalAlign: "-1px" }} aria-hidden="true" /> <T>Validated</T>
                  </span>
                ),
                option.checked === false && (
                  <span title={tr("The scheduler could not validate this change in advance")}><T>Not validated</T></span>
                ),
              ]}
            />
          </div>

          {!applicable && (
            <span className="d-block font-size-xs text-old-lace-700 mt-1">
              Needs a manual change, so it can't be applied automatically.
              {option.apply?.manual_steps?.map((step) => (
                <span key={step.step} className="d-block">Step {step.step}: {step.reason}</span>
              ))}
            </span>
          )}
          {applicable && conflict && (
            <span className="d-block font-size-xs text-iron-500 mt-1">
              <T>Overlaps the solution chosen for another problem.</T>
            </span>
          )}

          {steps.length > 0 && (
            <button
              type="button"
              className="align-self-start d-inline-flex align-items-center gap-1 border-none bg-none p-0 mt-1 font-size-xs color-primary"
              onClick={(event) => {
                event.stopPropagation();
                setShowSteps((value) => !value);
              }}
              aria-expanded={showSteps}
            >
              {showSteps ? tr("Hide proposed changes") : `${tr("View proposed changes")}${steps.length > 1 ? ` · ${steps.length}` : ""}`}
              <motion.span animate={{ rotate: showSteps ? 180 : 0 }} transition={{ duration: 0.18 }} className="d-inline-flex">
                <ChevronDown size={12} aria-hidden="true" />
              </motion.span>
            </button>
          )}
          <AnimatePresence initial={false}>
            {showSteps && (
              <motion.div key="steps" {...collapse} className="overflow-hidden" onClick={(e) => e.stopPropagation()}>
                <div className="pt-2">
                  <StepList steps={steps} omit={[option.title, option.summary, title, detail]} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

/** The exact changes of a solution: what each step does and each value's before → after. */
function StepList({ steps, omit = [] }) {
  return (
    <ol className="d-flex flex-column gap-2 m-0 p-0 list-unstyled">
      {steps.map((step) => (
        <li key={step.id ?? step.number} className="d-flex flex-column">
          {/* A single step that only repeats the solution's own wording shows just its values. */}
          {step.text && !(steps.length === 1 && (omit.includes(step.text) || omit.includes(friendly(step.text)))) && (
            <span>
              {steps.length > 1 && <span className="text-iron-500 tabular-nums me-1">{step.number}.</span>}
              {friendly(step.text)}
            </span>
          )}
          {step.changes?.map((change) => (
            <span key={change.field} className="d-flex flex-wrap align-items-center column-gap-1 font-size-xs tabular-nums">
              <span className="text-iron-500">{change.label}</span>
              <span className="text-iron-500 text-decoration-line-through">{change.from ?? "—"}</span>
              <ArrowRight size={10} className="text-iron-400" aria-label="to" />
              <span className="fw-medium">{change.to ?? "—"}</span>
            </span>
          ))}
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function ActionBar({ selectedCount, total, onClear, onCancel, onContinue }) {
  if (!total) {
    return (
      <Footer>
        <span />
        <Button variant="ghost" size="sm" onClick={onCancel}><T>Close</T></Button>
      </Footer>
    );
  }
  return (
    <Footer>
      <div className="d-flex flex-column gap-1 flex-grow-1" style={{ minWidth: 0, maxWidth: "14rem" }}>
        <span className="font-size-xs text-iron-600 text-nowrap">
          <span className="fw-semibold tabular-nums"><NumberFlow value={selectedCount} /></span> of {total} resolved
          {selectedCount > 0 && (
            <Button variant="link" size="sm" className="ms-2 font-size-xs" onClick={onClear}>
              <T>Clear</T>
            </Button>
          )}
        </span>
        <div
          className="progress"
          style={{ height: 3 }}
          role="progressbar"
          aria-label={tr("Problems with a selected solution")}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={selectedCount}
        >
          <div className="progress-bar bg-fern-500" style={{ width: `${(selectedCount / total) * 100}%` }} />
        </div>
      </div>
      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        <Button variant="ghost" size="sm" onClick={onCancel}><T>Cancel</T></Button>
        <Button size="sm" iconRight={ArrowRight} disabled={!selectedCount} onClick={onContinue}>
          <T>Review changes</T>
        </Button>
      </div>
    </Footer>
  );
}

/* ------------------------------------------------------------------ */
/* Confirm                                                             */
/* ------------------------------------------------------------------ */

function ConfirmView({ version, problems, selection, apply, onBack, onApply }) {
  const chosen = problems
    .map((problem) => ({ problem, option: findOption(problem, selection[problem.id]) }))
    .filter((entry) => entry.option);
  const unresolved = problems.length - chosen.length;
  const allSteps = chosen.flatMap(({ option }) => option.steps ?? []);
  const issuesFixed = chosen.reduce((sum, { option }) => sum + (option.fixes?.count ?? 0), 0);
  const kindCounts = changeKinds(allSteps, { count: true });
  const error = apply.isError ? apiError(apply.error) : null;

  return (
    <>
      <div className="drawer-content position-relative font-size-sm">
        <header className="d-flex flex-column gap-1 px-2 pt-2 pb-3">
          <span className="fw-semibold" style={{ fontSize: "1rem" }}><T>Review changes</T></span>
          <Meta
            items={[
              `${chosen.length} ${chosen.length === 1 ? "solution" : "solutions"}`,
              `${issuesFixed} ${issuesFixed === 1 ? "issue" : "issues"} resolved`,
              ...kindCounts,
              unresolved > 0 && <span className="text-old-lace-700">{unresolved} still unresolved</span>,
            ]}
          />
          <p className="m-0 font-size-xs text-iron-600">
            These change the settings and requests the timetable is generated from. A new version is created from{" "}
            <span className="fw-medium">{version?.label ?? "this version"}</span> and generated straight away; this
            version stays as it is.
          </p>
        </header>

        <AnimatePresence>
          {error && (
            <motion.div {...fade} role="alert" className="d-flex align-items-start gap-2 px-2 pb-3 font-size-xs">
              <Lead><CircleAlert size={14} className="text-red-700" /></Lead>
              <div className="d-flex flex-column">
                <span className="fw-medium text-red-700">{error.title}</span>
                <span className="text-iron-600">{error.description}</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="d-flex flex-column px-2 pb-3">
          {chosen.map(({ problem, option }, index) => {
            const conflict = (problem.issues?.length ?? 0) > 1 ? describeConnected(problem) : null;
            const worded = wordOption(option, sharedCause(problem));
            return (
            <Fragment key={problem.id}>
            {index > 0 && <RowDivider />}
            <div className="d-flex flex-column gap-2 py-2">
              <div className="d-flex align-items-start gap-2">
                <Lead><Check size={16} className="text-fern-600" /></Lead>
                <div className="d-flex flex-column" style={{ minWidth: 0 }}>
                  <span className="fw-medium">{worded.decision}</span>
                  <Meta items={[problem.day_label, conflict?.subject ?? describeProblem(problem).heading]} />
                </div>
              </div>
              <div style={INDENT}>
                <StepList steps={worded.steps ?? option.steps ?? []} omit={[option.title, option.summary]} />
              </div>
            </div>
            </Fragment>
            );
          })}
        </div>
      </div>
      <Footer>
        <span className="font-size-xs text-iron-500"><T>You can activate the new version once it is generated.</T></span>
        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onBack} disabled={apply.isPending}><T>Back</T></Button>
          <Button size="sm" loading={apply.isPending} disabled={!chosen.length} onClick={onApply}>
            {apply.isPending ? tr("Applying…") : tr("Apply and generate")}
          </Button>
        </div>
      </Footer>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Result                                                              */
/* ------------------------------------------------------------------ */

function ResultView({ result, onClose, onOpenVersion }) {
  const changes = result?.changes ?? [];
  const failed = changes.filter((change) => !change.applied).length;

  const openNewVersion = () => {
    if (result?.new_version) onOpenVersion?.(result.new_version);
    onClose();
  };

  return (
    <>
      <div className="drawer-content position-relative font-size-sm">
        <header className="d-flex flex-column gap-1 px-2 pt-2 pb-3">
          <span className="d-flex align-items-center gap-2">
            <motion.span
              className="d-inline-flex text-fern-600"
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
            >
              <CircleCheckBig size={18} aria-hidden="true" />
            </motion.span>
            <span className="fw-semibold" style={{ fontSize: "1rem" }}><T>Solutions applied</T></span>
          </span>
          {result?.message && <p className="m-0 font-size-xs text-iron-600">{result.message}</p>}
          <span className="d-flex align-items-center flex-wrap gap-2 font-size-xs mt-1">
            <span className="text-iron-500">
              <span className="fw-medium text-iron-900">{result?.source_version?.label ?? "—"}</span> unchanged
            </span>
            <ArrowRight size={12} className="text-iron-400" aria-hidden="true" />
            <span className="text-iron-500 d-inline-flex align-items-center gap-1">
              <span className="fw-medium text-iron-900">{result?.new_version?.label ?? "—"}</span>
              <span className="spinner-border text-iron-400" style={spinner("0.55rem")} aria-hidden="true" /> generating
            </span>
          </span>
        </header>

        {changes.length > 0 && (
          <div className="d-flex flex-column px-2 pb-3">
            <Label>Changes made · {changes.length}</Label>
            {changes.map((change, index) => (
              <Fragment key={`${change.solution_id}-${change.step}-${index}`}>
              {index > 0 && <RowDivider />}
              <div className="d-flex align-items-start gap-2 py-2">
                {change.applied ? (
                  <Lead><Check size={16} className="text-fern-600" /></Lead>
                ) : (
                  <Lead><CircleAlert size={16} className="text-old-lace-600" /></Lead>
                )}
                <div className="d-flex flex-column">
                  <span>
                    <span className="visually-hidden">{change.applied ? tr("Applied: ") : tr("Not applied: ")}</span>
                    {change.text}
                  </span>
                  {change.reason && <span className="font-size-xs text-iron-500">{change.reason}</span>}
                </div>
              </div>
              </Fragment>
            ))}
            {failed > 0 && (
              <span className="font-size-xs text-old-lace-700 pt-1">
                {failed} {failed === 1 ? "step was" : "steps were"} not applied and need a manual change.
              </span>
            )}
          </div>
        )}
      </div>
      <Footer>
        <Button variant="ghost" size="sm" onClick={onClose}><T>Stay on this version</T></Button>
        <Button size="sm" iconRight={ArrowRight} onClick={openNewVersion} disabled={!result?.new_version}>
          Open {result?.new_version?.label ?? "new version"}
        </Button>
      </Footer>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* States                                                              */
/* ------------------------------------------------------------------ */

function EmptyState({ icon: Icon, title, description, tone = "muted", children }) {
  return (
    <div className="d-flex flex-column align-items-center justify-content-center text-center gap-1 flex-grow-1 px-2 py-5 font-size-sm">
      <Icon size={22} className={`mb-1 ${TONE_TEXT[tone]}`} aria-hidden="true" />
      <span className="fw-semibold">{title}</span>
      {description && <span className="font-size-xs text-iron-600 mb-2">{description}</span>}
      {children}
    </div>
  );
}

function LoadingState() {
  return (
    <div className="drawer-content d-flex flex-column gap-2 px-2 py-2">
      <RectangleSkeleton width="30%" height="0.6rem" />
      <RectangleSkeleton width="45%" height="1rem" />
      <RectangleSkeleton width="80%" height="0.6rem" />
      {[...Array(4)].map((_, i) => (
        <RectangleSkeleton key={i} width="100%" height="2.75rem" />
      ))}
    </div>
  );
}
