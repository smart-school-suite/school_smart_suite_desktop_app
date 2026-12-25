import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import InputMask from "react-input-mask";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

export const DateTimeInput = forwardRef(function DateTimeInput(
  {
    value,
    onChange,
    id,
    name,
    placeholder = "YYYY-MM-DD HH:MM",
    validationSchema,
    optional = false,
    onValidationChange,
  },
  ref,
) {
  const [displayValue, setDisplayValue] = useState(value || "");
  const [inputError, setInputError] = useState("");
  const [isInputTouched, setIsInputTouched] = useState(false);
  const darkMode = useSelector((state) => state.theme.darkMode);

  const validateInput = useCallback(
    async (currentValue) => {
      if (optional && (currentValue === "" || currentValue == null)) {
        setInputError("");
        onValidationChange(true);
        return true;
      }
      if (!validationSchema) {
        setInputError("");
        onValidationChange(true);
        return true;
      }
      try {
        await validationSchema.validate(currentValue);
        setInputError("");
        onValidationChange(true);
        return true;
      } catch (err) {
        setInputError(translateServer(err.message));
        onValidationChange(false);
        return false;
      }
    },
    [optional, validationSchema, onValidationChange],
  );

  useEffect(() => {
    if (displayValue !== (value || "")) {
      setDisplayValue(value || "");
    }
    if (value && !isInputTouched) {
      setIsInputTouched(true);
      validateInput(value);
    } else if (!value && optional && isInputTouched) {
      setIsInputTouched(false);
      setInputError("");
      onValidationChange(true);
    }
  }, [value, optional, validateInput, displayValue, isInputTouched]);

  useImperativeHandle(ref, () => ({
    triggerValidation: async () => {
      setIsInputTouched(true);
      return validateInput(displayValue);
    },
    resetField: () => {
      setDisplayValue("");
      setInputError("");
      setIsInputTouched(false);
      onValidationChange(optional ? true : false);
    },
  }));

  const handleChange = (e) => {
    const rawValue = e.target.value;
    setDisplayValue(rawValue);

    const unmaskedValue = rawValue.replace(/[^0-9]/g, "");

    onChange(rawValue);

    if (unmaskedValue.length === 12) {
      if (isInputTouched) {
        validateInput(rawValue);
      }
    } else {
      if (isInputTouched) {
        onValidationChange(false);
      }
    }
  };

  const handleFocus = () => {
    setIsInputTouched(true);
    validateInput(displayValue);
  };

  const handleBlur = () => {
    validateInput(displayValue);
  };

  const feedbackContent =
    isInputTouched && inputError
      ? inputError
      : isInputTouched && !inputError && displayValue !== ""
        ? tr("Looks Good!")
        : null;

  const feedbackClasses = [
    "transition-all font-size-sm",
    isInputTouched && inputError
      ? "invalid-feedback"
      : isInputTouched && !inputError && displayValue !== ""
        ? "valid-feedback"
        : null,
    isInputTouched && (inputError || (!inputError && displayValue !== ""))
      ? "opacity-100"
      : "opacity-0",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="input-container">
      <InputMask
        mask="9999-99-99 99:99"
        maskChar="_"
        value={displayValue}
        onChange={handleChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        id={id}
        name={name}
        placeholder={placeholder}
        className={`form-control font-size-sm p-2 ${
          darkMode ? "dark-mode-input" : ""
        } ${isInputTouched && inputError ? "is-invalid" : ""} ${
          isInputTouched && !inputError && displayValue !== "" ? "is-valid" : ""
        }`}
      />
      <div className={`${feedbackClasses} mt-auto`}>{feedbackContent}</div>
    </div>
  );
});
