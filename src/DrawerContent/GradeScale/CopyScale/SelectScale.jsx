import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CircleCheck, Dot } from "lucide-react";
import SearchInput from "../../../components/FormComponents/InputComponents/SearchInput";
import { useGetGradeScaleCategories } from "../../../hooks/gradeScale/useGetGradeScaleCategories";
import { NotFoundError } from "../../../components/errors/Error";
import EmptyState from "../../../components/errors/EmptyState";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { setCopyScaleValue } from "../../../Slices/academics/gradeScaleSlice";
import { EXAM_TYPE_LABEL } from "@/constants";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { CategorySummary, StepFooter, StepHeader } from "../GradeScaleParts";

/** Who the scale is copied to: one category, or the rows picked in the table. */
export const copyTargets = (drawerData) => {
  const action = drawerData?.actionType || drawerData?.action;
  const selected = drawerData?.selectedGradeScales ?? [];
  if (action === "bulkCopy") return { isBulk: true, targets: selected };
  return { isBulk: false, targets: drawerData?.id ? [drawerData] : [] };
};

export function CopyTargetSummary({ drawerData }) {
  const { isBulk, targets } = copyTargets(drawerData);
  if (!isBulk) return <CategorySummary category={targets[0]} label={tr("Copy to")} />;
  const visible = targets.slice(0, 2);
  const more = targets.length - visible.length;
  return (
    <div className="d-flex flex-column">
      <small className="text-muted">{tr("Copy to {{n}} categories", { n: targets.length })}</small>
      <div className="d-flex flex-row align-items-center flex-wrap fw-semibold">
        {visible.map((item, index) => (
          <span key={item.id ?? index} className="d-inline-flex align-items-center">
            {index > 0 && <Dot size={14} className="text-iron-400" />}
            {item.grade_title || item.title}
          </span>
        ))}
        {more > 0 && (
          <span
            className="ms-2 badge rounded-pill bg-primary-50 color-primary fw-medium"
            title={targets.slice(2).map((item) => item.grade_title || item.title).join("\n")}
          >
            {tr("+{{n}} more", { n: more })}
          </span>
        )}
      </div>
    </div>
  );
}

function SourceCard({ category, selected, onSelect }) {
  const letters = (category?.grade_scale ?? [])
    .map((grade) => grade?.grade?.letter_grade)
    .filter(Boolean);
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`d-flex flex-row align-items-start gap-2 p-2 border rounded-3 w-100 text-start bg-transparent transition-all duration-200 ${
        selected ? "border-primary-300 bg-primary-50" : "hover-bg-iron-50 hover-border-iron-300 focus-ring-primary"
      }`}
    >
      <span className="d-flex flex-column gap-1 flex-grow-1 min-w-0">
        <span className="d-flex flex-row align-items-center flex-wrap fw-semibold">
          <span className="text-truncate">{category.grade_title}</span>
          {category.exam_type && (
            <>
              <Dot size={14} className="text-iron-400" />
              <span>{tr(EXAM_TYPE_LABEL[category.exam_type] ?? category.exam_type)}</span>
            </>
          )}
        </span>
        <span className="text-muted">
          {tr("Out of {{n}}", { n: category.max_score ?? "—" })}
          {" · "}
          {tr("{{n}} passing", { n: category.passing_grade_count ?? 0 })}
          {" · "}
          {tr("{{n}} failing", { n: category.failing_grade_count ?? 0 })}
        </span>
        {letters.length > 0 && (
          <span className="d-flex flex-row flex-wrap gap-1 pt-1">
            {letters.map((letter, index) => (
              <span
                key={`${letter}-${index}`}
                className="rounded-2 px-2 bg-iron-100 text-iron-500 fw-medium"
                style={{ fontSize: "0.72rem", lineHeight: "1.3rem" }}
              >
                {letter}
              </span>
            ))}
          </span>
        )}
      </span>
      <CircleCheck size={16} className="flex-shrink-0 color-primary" style={{ opacity: selected ? 1 : 0 }} aria-hidden="true" />
    </button>
  );
}

function SelectScale({ stepBar, requestClose, nextStep, drawerData }) {
  const dispatch = useDispatch();
  const source = useSelector((state) => state.gradeScale.gradeScale.copyGrade?.sourceScale);
  const [query, setQuery] = useState("");
  const { data, isLoading, error } = useGetGradeScaleCategories();
  const { targets } = copyTargets(drawerData);

  // A scale can be copied from any configured category that is not a target.
  const sources = useMemo(() => {
    const targetIds = new Set(targets.map((item) => item.id));
    const needle = query.trim().toLowerCase();
    return (data?.data ?? [])
      .filter((cat) => cat?.is_configured && !targetIds.has(cat.id))
      .filter(
        (cat) =>
          !needle ||
          `${cat.grade_title ?? ""} ${cat.exam_type ?? ""} ${cat.max_score ?? ""}`
            .toLowerCase()
            .includes(needle),
      );
  }, [data, targets, query]);

  return (
    <>
      <StepHeader title={tr("Copy Grade Scale")} onClose={requestClose} />
      {stepBar}
      <div className="drawer-content p-2 font-size-sm" style={{ paddingBottom: "6rem" }}>
        <div className="d-flex flex-column gap-3">
          <CopyTargetSummary drawerData={drawerData} />
          <div className="d-flex flex-column gap-2">
            <span className="fw-medium"><T>Copy grades from</T></span>
            <SearchInput placeholder={tr("Search Scale")} value={query} onChange={setQuery} />
          </div>
          {isLoading ? (
            <div className="d-flex flex-column gap-2">
              {[...Array(4)].map((_, index) => (
                <RectangleSkeleton key={index} height="5rem" width="100%" />
              ))}
            </div>
          ) : error ? (
            <NotFoundError
              title={translateServer(error?.response?.data?.errors?.title) || tr("Could not load the grade scales")}
              description={
                translateServer(error?.response?.data?.errors?.description) ||
                tr("Check your connection and try again.")
              }
            />
          ) : sources.length === 0 ? (
            <EmptyState
              mascot={query ? "notFound" : "empty"}
              title={query ? tr("No scale matches your search") : tr("No scale to copy from")}
              description={
                query
                  ? tr("Try another title or exam type.")
                  : tr("Configure a grade scale for another category first, then copy it here.")
              }
            />
          ) : (
            <div className="d-flex flex-column gap-2" role="radiogroup" aria-label={tr("Copy grades from")}>
              {sources.map((category) => (
                <SourceCard
                  key={category.id}
                  category={category}
                  selected={source?.id === category.id}
                  onSelect={() => dispatch(setCopyScaleValue({ field: "source", value: category }))}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <StepFooter>
        <Button variant="ghost" onClick={requestClose}>
          <T>Cancel</T>
        </Button>
        <Button onClick={nextStep} disabled={!source?.id || targets.length === 0} iconRight={ArrowRight}>
          <T>Review Scale</T>
        </Button>
      </StepFooter>
    </>
  );
}
export default SelectScale;
