import { translateServer } from "../../../i18n/serverText";
import { tr } from "../../../i18n/T";
// Pure helpers for the timetable resolution drawer. They read the shape
// returned by GET semester-timetable/version/{id}/solutions:
//   { version, summary, days[{ day, day_label, issue_count, problems[] }], setup_problems[] }
// problem: { id, day, title, description, issues[], options[] }
// option:  { id, rank, recommended, title, summary, fixes, effort, checked, apply, steps[] }

export const allProblems = (days = []) =>
  days.flatMap((day) => day.problems ?? []);

export const findOption = (problem, optionId) =>
  problem?.options?.find((option) => option.id === optionId) ?? null;

export const canApplyOption = (option) => option?.apply?.possible !== false;

export const recommendedOption = (problem) =>
  (problem.options ?? []).find(
    (option) => option.recommended && canApplyOption(option),
  ) ??
  (problem.options ?? []).find(canApplyOption) ??
  null;

export const problemSeverity = (problem) =>
  (problem.issues ?? []).some((issue) => issue.severity === "blocking")
    ? "blocking"
    : "warning";

// Issue ids already claimed by selections on *other* problems. The API
// refuses two solutions that fix the same issue (422 "Solutions Overlap").
export const claimedIssueIds = (selection, problems, exceptProblemId) => {
  const claimed = new Set();
  problems.forEach((problem) => {
    if (problem.id === exceptProblemId) return;
    const option = findOption(problem, selection[problem.id]);
    option?.fixes?.issue_ids?.forEach((id) => claimed.add(id));
  });
  return claimed;
};

export const overlapsClaimed = (option, claimed) =>
  (option?.fixes?.issue_ids ?? []).some((id) => claimed.has(id));

// Drop selections that no longer exist (e.g. after the solutions refetch).
export const pruneSelection = (selection, problems) => {
  const next = {};
  problems.forEach((problem) => {
    const option = findOption(problem, selection[problem.id]);
    if (option && canApplyOption(option)) next[problem.id] = option.id;
  });
  const same =
    Object.keys(next).length === Object.keys(selection).length &&
    Object.keys(next).every((id) => selection[id] === next[id]);
  return same ? selection : next;
};

// Request body for POST .../solutions/apply, in problem order.
export const toApplyPayload = (selection, problems) =>
  problems
    .map((problem) => selection[problem.id])
    .filter(Boolean);

export const apiError = (error) => ({
  title:
    translateServer(error?.response?.data?.errors?.title) ??
    (error?.response ? tr("Could not apply solutions") : tr("Connection problem")),
  description:
    translateServer(error?.response?.data?.errors?.description) ??
    (error?.response
      ? tr("Something went wrong while applying the chosen solutions.")
      : tr("We could not reach the server. Check your connection and try again.")),
  status: error?.response?.status ?? null,
});

// One word for whether the timetable can be used, from the counts the API
// already returns (and the version status while it is not generated yet).
export const overallStatus = (insight) => {
  const summary = insight?.summary ?? {};
  const status = insight?.version?.scheduler_status;
  if (status === "pending") return { label: tr("Not generated yet"), tone: "muted" };
  if (status === "generating") return { label: tr("Generating"), tone: "muted" };
  if (summary.blocking_count > 0) return { label: tr("Not usable"), tone: "danger" };
  // Usable is a success: warnings are requests not honoured, not a broken timetable.
  if (summary.warning_count > 0) return { label: tr("Usable"), tone: "success" };
  if (status === "failed" || status === "error") return { label: tr("Not generated"), tone: "danger" };
  return { label: tr("Ready"), tone: "success" };
};

// What kind of change a step makes, read from its action and changed fields
// (step: { action: move|modify|replace|remove|relax|review, changes[{ field }] }).
// Every solution changes the settings or requests the timetable is generated
// from; none edits the generated timetable directly.
const CHANGE_KINDS = {
  limit: ["Limit raised", "limits raised"],
  preference: ["Preference relaxed", "preferences relaxed"],
  setting: ["Setting change", "setting changes"],
  time: ["Time change", "time changes"],
  reassign: ["Teacher or hall swap", "teacher or hall swaps"],
  remove: ["Removal", "removals"],
  manual: ["Manual step", "manual steps"],
};

export const stepKind = (step) => {
  switch (step?.action) {
    case "relax":
      return (step.changes ?? []).some((change) => change.field === "allow_outside_preference")
        ? "preference"
        : "limit";
    case "modify":
      return "setting";
    case "move":
      return "time";
    case "replace":
      return "reassign";
    case "remove":
      return "remove";
    case "review":
      return "manual";
    default:
      return null;
  }
};

// Distinct kinds of a list of steps, in a stable order: ["Limit raised", …],
// or with { count: true } ["1 limit raised", "2 time changes", …].
export const changeKinds = (steps = [], { count = false } = {}) => {
  const tally = {};
  steps.forEach((step) => {
    const kind = stepKind(step);
    if (kind) tally[kind] = (tally[kind] ?? 0) + 1;
  });
  return Object.keys(CHANGE_KINDS)
    .filter((kind) => tally[kind])
    .map((kind) => {
      const [label, plural] = CHANGE_KINDS[kind];
      if (!count) return label;
      return tally[kind] === 1 ? `1 ${label.charAt(0).toLowerCase()}${label.slice(1)}` : `${tally[kind]} ${plural}`;
    });
};
