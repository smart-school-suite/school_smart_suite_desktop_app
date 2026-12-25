import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import InputMask from "react-input-mask";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

/** Empty, or only the mask's placeholders ("____-__-__"). */
const isBlankDate = (value) => !value || !String(value).replace(/[_-]/g, "");

function DateInputComponent(
  {
    value,
    onChange,
    onValidationChange,
    placeholder = "YYYY-MM-DD",
    validationSchema,
    id,
    name,
    className = "",
    // true: an empty date is valid (e.g. "leave blank for the default").
    optional = false,
  },
  ref,
) {
  const [displayValue, setDisplayValue] = useState(value || "");
  const [inputError, setInputError] = useState("");
  const [isInputTouched, setIsInputTouched] = useState(false);
  const darkMode = useSelector((state) => state.theme.darkMode);

  // 🔹 Validate input
  const validateInput = useCallback(
    async (currentValue) => {
      if (isBlankDate(currentValue)) {
        setInputError("");
        onValidationChange?.(true);
        return true;
      }
      if (!validationSchema) {
        setInputError("");
        onValidationChange?.(true);
        return true;
      }
      try {
        await validationSchema.validate(currentValue);
        setInputError("");
        onValidationChange?.(true);
        return true;
      } catch (err) {
        setInputError(translateServer(err.message) || tr("Invalid date"));
        onValidationChange?.(false);
        return false;
      }
    },
    [validationSchema, onValidationChange],
  );

  // 🔹 Sync displayValue with value prop. A value set from outside (e.g. a
  // "fill in" action) is re-validated even after the field was touched, so a
  // stale error does not stay on a now-valid date.
  useEffect(() => {
    if (value !== displayValue) {
      setDisplayValue(value || "");
      if (value) {
        setIsInputTouched(true);
        validateInput(value);
      }
    }
  }, [value, validateInput]); // No displayValue or isInputTouched in dependencies

  // 🔹 Handle input change
  const handleChange = useCallback(
    (e) => {
      const rawValue = e.target.value;
      setDisplayValue(rawValue);
      onChange?.(rawValue); // Pass raw value to parent, even if incomplete

      if (isInputTouched) {
        validateInput(rawValue);
      }
    },
    [onChange, isInputTouched, validateInput],
  );

  // 🔹 Handle focus
  const handleFocus = useCallback(() => {
    setIsInputTouched(true);
    if (displayValue) {
      validateInput(displayValue);
    }
  }, [displayValue, validateInput]);

  // 🔹 Handle blur
  const handleBlur = useCallback(() => {
    validateInput(displayValue);
  }, [displayValue, validateInput]);

  // 🔹 Expose imperative validation
  useImperativeHandle(
    ref,
    () => ({
      triggerValidation: async () => {
        if (isBlankDate(displayValue)) {
          if (optional) {
            setInputError("");
            onValidationChange?.(true);
            return true;
          }
          setIsInputTouched(true);
          setInputError("Date is required");
          onValidationChange?.(false);
          return false;
        }
        return validateInput(displayValue);
      },
    }),
    [displayValue, validateInput, onValidationChange, optional],
  );

  // 🔹 Feedback helpers
  const feedbackContent =
    isInputTouched && inputError
      ? inputError
      : isInputTouched && !inputError && displayValue
        ? tr("Looks Good!")
        : "";

  const feedbackClasses = [
    "transition-all font-size-sm",
    isInputTouched && inputError
      ? "invalid-feedback"
      : isInputTouched && !inputError && displayValue
        ? "valid-feedback"
        : "",
    isInputTouched && (inputError || (!inputError && displayValue))
      ? "opacity-100"
      : "opacity-0",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`input-container ${className}`.trim()}>
      <InputMask
        mask="9999-99-99"
        maskChar="_"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        id={id}
        name={name}
        placeholder={placeholder}
        aria-describedby={`${id}-hint`}
        className={`form-control date-input-field p-2 font-size-sm ${
          darkMode ? "dark-mode-input" : ""
        } ${isInputTouched && inputError ? "is-invalid" : ""} ${
          isInputTouched && !inputError && displayValue ? "is-valid" : ""
        }`}
      />
      <div className={`${feedbackClasses} mt-auto`}>{feedbackContent}</div>
    </div>
  );
}

export const DateInput = React.memo(forwardRef(DateInputComponent));
