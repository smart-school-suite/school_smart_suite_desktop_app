import { NumberInput } from "../../../components/FormComponents/InputComponents";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { allFieldsValid } from "../../../utils/functions";
import { numberSchema } from "../../../utils/validation";
import { useSelector, useDispatch } from "react-redux";
import { useQueryClient } from "@tanstack/react-query";
import {
  updatedGradeContext,
  resetScaleState,
} from "../../../Slices/academics/gradeScaleSlice";
import { Scale, Dot, Sparkles, Cog, CircleCheck, Check } from "lucide-react";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import Button, { CloseButton } from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
function ScaleSetup({
  handleClose,
  nextStep,
  previousStep,
  fullStep,
  currentStep,
  drawerData,
}) {
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const moduleState = useSelector((state) => state.gradeScale.gradeScale);
  const scoreRef = useRef();
  const [formData, setFormData] = useState({
    score: drawerData?.max_score ?? "",
    gen_type: moduleState?.configType ?? "automatic",
  });
  const [isValid, setIsValid] = useState({
    score: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handlePrevalidation = async () => {
    const score = await scoreRef.current.triggerValidation();
    return {
      score,
    };
  };
  const handleNext = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError("Invalid Fields", "Some Fields Seem To Be Invalid Please Go Through the form and try again");
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError("Invalid Fields", "Some Fields Seem To Be Invalid Please Go Through the form and try again");
      return;
    }
    dispatch(
      updatedGradeContext({
        field: "category",
        data: { drawerData },
        maxScore: formData.score,
        configType: formData.gen_type,
      }),
    );
    nextStep();
  };
  return (
    <>
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom p-2 font-size-sm">
        <span className="fw-medium"><T>Grade Scale Configuration</T></span>
        <CloseButton
          aria-label={tr("Close drawer")}
          onClick={() => {
            handleClose();
            dispatch(resetScaleState());
            queryClient.invalidateQueries({
              queryKey: [
                "grade-scale-category",
                moduleState.drawerData.id,
              ],
            });
          }}
        />
      </div>
      <div className="drawer-content px-2 font-size-sm pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-5">
          <div className="d-flex flex-row justify-content-between">
            <div className="d-flex flex-row align-items-center gap-2">
              <div
                className="d-flex flex-row align-items-center justify-content-center font-size-md fw-semibold gap-2 rounded-3 primary-background-100 color-primary"
                style={{ height: "2.5rem", width: "2.5rem" }}
              >
                <Scale size={16} />
              </div>
              <div className="d-flex flex-column">
                <small className="text-muted"><T>Category</T></small>
                <div className="d-flex flex-row align-items-center gap-1">
                  <span className="fw-semibold font-size-md">
                    {drawerData.grade_title}
                  </span>
                  <Dot size={16} />
                  <span className="fw-semibold font-size-md text-capitalize">
                    {drawerData.exam_type}
                  </span>
                  {formData.score && (
                    <>
                      <Dot size={16} />
                      <span className="fw-semibold font-size-md text-capitalize">
                        {formData.score}
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>
            <span className="text-end fw-medium text-capitalize">{`step ${currentStep} of ${fullStep} completed`}</span>
          </div>
          <div className="d-flex flex-column gap-2">
            <span className="fw-medium">
              <T>How would you like to configure this scale?</T>
            </span>
            <div className="d-flex flex-row align-items-center gap-2">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`card p-2 rounded-4 transition-all
                   d-flex flex-column gap-3 pointer-cursor w-50
                  ${
                    formData.gen_type === "automatic"
                      ? "shadow-fern-100-lg border-fern-300"
                      : "border-none border shadow-sm"
                  } `}
                onClick={() => {
                  handleStateChange("gen_type", "automatic", setFormData);
                }}
              >
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <div className="d-flex flex-row align-items-center gap-1">
                    <Sparkles size={16} />
                    <span className="fw-semibold"><T>Generate automatically</T></span>
                  </div>
                  <AnimatePresence>
                    {formData.gen_type === "automatic" && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      >
                        <CircleCheck size={16} className="green-color" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <p className="text-muted">
                  <T>Create a grade scale based on your maximum score. You can
                  review and customize it before saving.</T>
                </p>
                <small className="text-muted"><T>Recommended</T></small>
              </motion.div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`card p-2 rounded-4 transition-all w-50
                   d-flex flex-column gap-3 pointer-cursor 
                  ${
                    formData.gen_type === "manual"
                      ? "shadow-fern-100-lg border-fern-300"
                      : "border-none border shadow-sm"
                  } `}
                onClick={() => {
                  handleStateChange("gen_type", "manual", setFormData);
                }}
              >
                <div className="d-flex flex-row align-items-center justify-content-between">
                  <div className="d-flex flex-row align-items-center gap-1">
                    <Cog size={16} />
                    <span className="fw-semibold"><T>Configure manually</T></span>
                  </div>
                  <AnimatePresence>
                    {formData.gen_type === "manual" && (
                      <motion.div
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 500,
                          damping: 30,
                        }}
                      >
                        <CircleCheck size={16} className="green-color" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <p className="text-muted">
                  <T>Set the score ranges, grade points, and other values yourself.</T>
                </p>
                <small className="text-muted"><T>Custom build</T></small>
              </motion.div>
            </div>
          </div>
          <div className="d-flex flex-column gap-2">
            <div className="d-flex flex-row align-items-center gap-1">
              <span className="fw-medium"><T>Maximum score</T></span>
            </div>
            <NumberInput
              ref={scoreRef}
              placeholder={"Enter Maximum Score"}
              onChange={(value) =>
                handleStateChange("score", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("score", value, setIsValid)
              }
              validationSchema={numberSchema({
                min: 1,
                max: 1000,
                required: true,
                messages: {
                  max: `Maximum Score Must Not Exceed 1000`,
                  min: `Maximum Score Must Be Atleast 1`,
                  required: "Maximum Score Required",
                },
              })}
              step={"0.1"}
              value={formData.score}
            />
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={() => handleNext()}>
              next
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default ScaleSetup;
