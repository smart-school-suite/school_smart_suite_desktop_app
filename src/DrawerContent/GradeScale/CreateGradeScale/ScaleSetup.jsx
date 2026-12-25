import { useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ArrowRight, CircleCheck, Cog, Info, Sparkles } from "lucide-react";
import { NumberInput } from "../../../components/FormComponents/InputComponents";
import { numberSchema } from "../../../utils/validation";
import { updatedGradeContext } from "../../../Slices/academics/gradeScaleSlice";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { CategorySummary, StepFooter, StepHeader } from "../GradeScaleParts";

const SETUP_OPTIONS = [
  {
    value: "automatic",
    icon: Sparkles,
    get title() { return tr("Generate automatically"); },
    get description() { return tr("Build the grades from the maximum score. You can review and change them before saving."); },
    get hint() { return tr("Recommended"); },
  },
  {
    value: "manual",
    icon: Cog,
    get title() { return tr("Configure manually"); },
    get description() { return tr("Set each grade's score range, grade points and result yourself."); },
  },
];

function SetupOption({ option, selected, onSelect }) {
  const Icon = option.icon;
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      className={`d-flex flex-row align-items-start gap-2 p-2 border rounded-3 text-start w-100 bg-transparent transition-all duration-200 ${
        selected
          ? "border-primary-300 bg-primary-50"
          : "hover-bg-iron-50 hover-border-iron-300 focus-ring-primary"
      }`}
    >
      <Icon size={16} className={`flex-shrink-0 mt-1 ${selected ? "color-primary" : "text-iron-400"}`} />
      <span className="d-flex flex-column gap-1 flex-grow-1">
        <span className="d-flex flex-row align-items-center gap-2">
          <span className="fw-semibold"><T>{option.title}</T></span>
          {option.hint && <small className="text-muted"><T>{option.hint}</T></small>}
        </span>
        <span className="text-muted"><T>{option.description}</T></span>
      </span>
      <CircleCheck
        size={16}
        className="flex-shrink-0 mt-1 color-primary"
        style={{ opacity: selected ? 1 : 0 }}
        aria-hidden="true"
      />
    </button>
  );
}

function ScaleSetup({ mode = "create", stepBar, requestClose, nextStep, drawerData }) {
  const isUpdate = mode === "update";
  const dispatch = useDispatch();
  const moduleState = useSelector((state) => state.gradeScale.gradeScale);
  const { formError, errorBannerRef, setClientError, clearFormError } = useFormError();
  const scoreRef = useRef();

  // Coming back from the grade list keeps what was chosen there.
  const [score, setScore] = useState(
    moduleState?.draft?.maximumScore || (drawerData?.max_score ?? ""),
  );
  const [genType, setGenType] = useState(moduleState?.configType ?? "automatic");

  const handleNext = async () => {
    const valid = await scoreRef.current?.triggerValidation?.();
    if (valid === false) {
      setClientError(
        tr("Check the maximum score"),
        tr("Enter a maximum score between 1 and 1000."),
      );
      return;
    }
    clearFormError();
    dispatch(
      updatedGradeContext({
        field: "category",
        data: { drawerData },
        maxScore: score,
        configType: isUpdate ? "manual" : genType,
      }),
    );
    nextStep();
  };

  return (
    <>
      <StepHeader
        title={isUpdate ? tr("Update Grade Scale") : tr("Grade Scale Configuration")}
        onClose={requestClose}
      />
      {stepBar}
      <div className="drawer-content p-2 font-size-sm">
        <div className="d-flex flex-column gap-3">
          <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />
          <CategorySummary category={drawerData} maxScore={score} />

          {!isUpdate && (
            <div className="d-flex flex-column gap-2" role="radiogroup" aria-label={tr("How would you like to configure this scale?")}>
              <span className="fw-medium"><T>How would you like to configure this scale?</T></span>
              {SETUP_OPTIONS.map((option) => (
                <SetupOption
                  key={option.value}
                  option={option}
                  selected={genType === option.value}
                  onSelect={() => {
                    clearFormError();
                    setGenType(option.value);
                  }}
                />
              ))}
            </div>
          )}

          <div className="d-flex flex-column gap-1">
            <span className="fw-medium"><T>Maximum score</T></span>
            <NumberInput
              ref={scoreRef}
              placeholder={tr("Enter Maximum Score")}
              onChange={(value) => {
                clearFormError();
                setScore(value);
              }}
              validationSchema={numberSchema({
                min: 1,
                max: 1000,
                required: true,
                messages: {
                  max: tr("Maximum Score Must Not Exceed 1000"),
                  min: tr("Maximum Score Must Be Atleast 1"),
                  required: tr("Maximum Score Required"),
                },
              })}
              step={"0.1"}
              value={score}
            />
            <small className="d-flex flex-row align-items-center gap-1 text-muted">
              <Info size={12} className="flex-shrink-0" />
              {isUpdate ? (
                <T>Your grades are kept. Any grade above a lower maximum is flagged on the next step.</T>
              ) : (
                <T>Every grade's score range must stay within this score.</T>
              )}
            </small>
          </div>
        </div>
      </div>
      <StepFooter>
        <Button variant="ghost" onClick={requestClose}>
          <T>Cancel</T>
        </Button>
        <Button onClick={handleNext} iconRight={ArrowRight}>
          <T>Continue</T>
        </Button>
      </StepFooter>
    </>
  );
}
export default ScaleSetup;
