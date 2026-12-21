import { v4 as uuidv4 } from "uuid";

// Every field a grade needs before it can be saved.
export const GRADE_FIELDS = [
  "min_score",
  "max_score",
  "grade_point",
  "performance",
  "result",
  "resit_result",
];

const hasValue = (value) =>
  value !== null && value !== undefined && String(value).trim() !== "";

const isNumeric = (value) => hasValue(value) && Number.isFinite(Number(value));

// "12.5" -> "12.50"; anything that is not a number becomes "" so an
// unconfigured grade never shows (or sends) "NaN".
const toScore = (value) => (isNumeric(value) ? Number(value).toFixed(2) : "");

const field = (value) => ({ value, isValid: null });

/**
 * Turns the API's `grade_scales` list into the draft the wizard edits,
 * keyed by letter grade id.
 */
const toDraftGrades = (gradeScales = []) =>
  (gradeScales ?? []).reduce((acc, item) => {
    const config = item?.configuration ?? {};
    if (!item?.letter_grade_id) return acc;
    acc[item.letter_grade_id] = {
      letter_grade_id: item.letter_grade_id,
      letter_grade: item.letter_grade ?? "",
      grade_scale_id: config.id ?? null,
      is_configured: Boolean(config.is_configured),
      min_score: field(toScore(config.minimum_score)),
      max_score: field(toScore(config.maximum_score)),
      grade_point: field(toScore(config.grade_points)),
      performance: field(config.performance ?? ""),
      result: field(config.result ? String(config.result).toLowerCase() : ""),
      resit_result: field(
        config.resit_result ? String(config.resit_result).toLowerCase() : "",
      ),
    };
    return acc;
  }, {});

/**
 * "complete": every field is filled and no input reported itself invalid.
 * "partial": some fields are filled. "empty": nothing filled yet.
 */
const gradeCompletion = (grade) => {
  if (!grade) return "empty";
  const filled = GRADE_FIELDS.filter((key) => hasValue(grade[key]?.value));
  if (filled.length === 0) return "empty";
  const invalid = GRADE_FIELDS.some((key) => grade[key]?.isValid === false);
  return filled.length === GRADE_FIELDS.length && !invalid
    ? "complete"
    : "partial";
};

const summarizeGrades = (grades = {}) => {
  const list = Object.values(grades ?? {});
  const byStatus = { complete: [], partial: [], empty: [] };
  list.forEach((grade) => byStatus[gradeCompletion(grade)].push(grade));
  return { total: list.length, ...byStatus };
};

// Scores go out with at most two decimals, which is what the API accepts.
const toPayloadNumber = (value) => Number(Number(value).toFixed(2));

const buildGradePayload = (grades = {}, { withId = false } = {}) =>
  Object.values(grades ?? {})
    .filter((grade) => gradeCompletion(grade) === "complete")
    // An update can only change grades the scale already has.
    .filter((grade) => !withId || Boolean(grade.grade_scale_id))
    .map((grade) => ({
      ...(withId ? { grade_scale_id: grade.grade_scale_id ?? null } : {}),
      letter_grade_id: grade.letter_grade_id,
      result: grade.result.value,
      resit_result: grade.resit_result.value,
      performance: String(grade.performance.value).trim(),
      maximum_score: toPayloadNumber(grade.max_score.value),
      minimum_score: toPayloadNumber(grade.min_score.value),
      grade_points: toPayloadNumber(grade.grade_point.value),
    }));

const hasGradeScaleChanges = (initialConfig, draft) => {
  if (!initialConfig || !draft) {
    return false;
  }

  if (String(initialConfig.maximumScore ?? "") !== String(draft.maximumScore ?? "")) {
    return true;
  }

  const initialGrades = initialConfig.grades ?? {};
  const draftGrades = draft.grades ?? {};

  const initialGradeIds = Object.keys(initialGrades);
  const draftGradeIds = Object.keys(draftGrades);

  if (initialGradeIds.length !== draftGradeIds.length) {
    return true;
  }

  for (const gradeId of draftGradeIds) {
    const initialGrade = initialGrades[gradeId];
    const draftGrade = draftGrades[gradeId];

    if (!initialGrade || !draftGrade) {
      return true;
    }

    for (const key of GRADE_FIELDS) {
      const initialValue = initialGrade[key]?.value ?? "";
      const draftValue = draftGrade[key]?.value ?? "";

      if (String(initialValue) !== String(draftValue)) {
        return true;
      }
    }
  }

  return false;
};

const validateGradeScale = (grades, maximumScore) => {
  const conflicts = [];
  const warnings = [];

  const gradeEntries = Object.values(grades ?? {});
  const maximum = isNumeric(maximumScore) ? Number(maximumScore) : null;

  for (let i = 0; i < gradeEntries.length; i++) {
    const grade = gradeEntries[i];
    const gradeId = grade.letter_grade_id;

    const hasRange =
      isNumeric(grade.min_score?.value) && isNumeric(grade.max_score?.value);
    const min = Number(grade.min_score?.value);
    const max = Number(grade.max_score?.value);

    if (hasRange) {
      if (min > max) {
        conflicts.push({ id: uuidv4(), type: "invalid_grade_range", grade_ids: [gradeId] });
      }

      if (min < 0 || max < 0) {
        conflicts.push({ id: uuidv4(), type: "negative_score", grade_ids: [gradeId] });
      }

      if (maximum !== null && (min > maximum || max > maximum)) {
        conflicts.push({ id: uuidv4(), type: "score_exceeds_maximum", grade_ids: [gradeId] });
      }

      for (let j = i + 1; j < gradeEntries.length; j++) {
        const otherGrade = gradeEntries[j];
        if (
          !isNumeric(otherGrade.min_score?.value) ||
          !isNumeric(otherGrade.max_score?.value)
        ) {
          continue;
        }
        const otherMin = Number(otherGrade.min_score.value);
        const otherMax = Number(otherGrade.max_score.value);

        if (min <= otherMax && max >= otherMin) {
          conflicts.push({
            id: uuidv4(),
            type: "grade_range_overlap",
            grade_ids: [gradeId, otherGrade.letter_grade_id],
          });
        }
      }
    }

    const performance = grade.performance?.value;

    if (hasValue(performance)) {
      for (let j = i + 1; j < gradeEntries.length; j++) {
        const otherPerformance = gradeEntries[j].performance?.value;
        if (!hasValue(otherPerformance)) continue;

        if (
          String(performance).trim().toLowerCase() ===
          String(otherPerformance).trim().toLowerCase()
        ) {
          warnings.push({
            id: uuidv4(),
            type: "duplicate_performance",
            grade_ids: [gradeId, gradeEntries[j].letter_grade_id],
          });
        }
      }
    }
  }

  return {
    isValid: conflicts.length === 0,
    conflicts,
    warnings,
  };
};

const involves = (id, issues = []) =>
  (issues ?? []).some((issue) => issue?.grade_ids?.includes(id));

function isError(id, conflictsArray) {
  return involves(id, conflictsArray);
}

function isWarning(id, warningsArray) {
  return involves(id, warningsArray);
}

function isConflicting(id, conflictsArray) {
  return involves(
    id,
    (conflictsArray ?? []).filter((item) => item.type === "grade_range_overlap"),
  );
}

function groupGradeScaleErrors(id, conflictsArray = [], warningsArray = []) {
  return {
    conflicts: (conflictsArray ?? []).filter((c) => c?.grade_ids?.includes(id)),
    warnings: (warningsArray ?? []).filter((w) => w?.grade_ids?.includes(id)),
  };
}

// One plain sentence per issue, for the grade list and the editor.
const ISSUE_TEXT = {
  invalid_grade_range: "The minimum score is higher than the maximum score.",
  negative_score: "Scores cannot be negative.",
  score_exceeds_maximum: "The range goes above the maximum score.",
  grade_range_overlap: "This range overlaps grade {{other}}.",
  duplicate_performance: "Grade {{other}} uses the same performance level.",
};

const describeIssue = (issue, gradeId, grades = {}) => {
  const otherId = issue?.grade_ids?.find((id) => id !== gradeId);
  return {
    text: ISSUE_TEXT[issue?.type] ?? "This grade needs a review.",
    other: otherId ? grades?.[otherId]?.letter_grade ?? "" : "",
  };
};

export {
  hasGradeScaleChanges,
  validateGradeScale,
  isConflicting,
  isError,
  isWarning,
  groupGradeScaleErrors,
  toDraftGrades,
  gradeCompletion,
  summarizeGrades,
  buildGradePayload,
  describeIssue,
  hasValue,
};
