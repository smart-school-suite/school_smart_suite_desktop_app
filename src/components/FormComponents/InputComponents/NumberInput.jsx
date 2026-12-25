import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

export const NumberInput = forwardRef(function NumberInput(
  {
    onChange,
    onValidationChange,
    value,
    placeholder,
    validationSchema,
    className = "",
    step = "1",
    type = "number",
    optional = false,
  },
  ref,
) {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [inputValue, setInputValue] = useState(value ?? "");
  const [inputError, setInputError] = useState("");
  const [isInputTouched, setIsInputTouched] = useState(false);

  useEffect(() => {
    const stringValue = value ?? "";
    setInputValue(stringValue);
    if (stringValue !== "") {
      setIsInputTouched(true);
      validateInput(stringValue);
    }
  }, [value]);

  const validateInput = async (currentValue) => {
    if (!validationSchema) {
      if (onValidationChange) onValidationChange(true);
      return true;
    }
    try {
      await validationSchema.validate(currentValue);
      setInputError("");
      if (onValidationChange) onValidationChange(true);
      return true;
    } catch (err) {
      setInputError(translateServer(err.message));
      if (onValidationChange) onValidationChange(false);
      return false;
    }
  };

  const handleInputChange = (e) => {
    const { value: newValue } = e.target;
    setInputValue(newValue);
    if (onChange) onChange(newValue);
    if (isInputTouched) {
      validateInput(newValue);
    }
  };

  const handleInputFocus = () => {
    setIsInputTouched(true);
    validateInput(inputValue);
  };

  const handleInputBlur = () => {
    validateInput(inputValue);
  };

  useImperativeHandle(ref, () => ({
    triggerValidation: () => {
      setIsInputTouched(true);
      return validateInput(inputValue);
    },
    getValue: () => inputValue,
  }));

  const feedbackContent =
    isInputTouched && inputError
      ? inputError
      : isInputTouched && !inputError && inputValue !== ""
        ? tr("Looks Good!")
        : "";

  const feedbackClasses = [
    "transition-all font-size-sm",
    isInputTouched && inputError
      ? "invalid-feedback transition-all"
      : isInputTouched && !inputError && inputValue !== ""
        ? "valid-feedback transition-all"
        : null,
    isInputTouched && (inputError || (!inputError && inputValue !== ""))
      ? "opacity-100 transition-all"
      : "opacity-0 transition-all",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="input-container">
      <input
        type={type}
        step={step}
        value={inputValue}
        onChange={handleInputChange}
        onFocus={handleInputFocus}
        onBlur={handleInputBlur}
        placeholder={placeholder}
        className={`${className} form-control font-size-sm p-2 ${
          darkMode ? "dark-mode-input" : ""
        } ${isInputTouched && inputError ? "is-invalid" : ""} ${
          isInputTouched && !inputError && inputValue !== "" ? "is-valid" : ""
        }`}
      />
      <div className={`${feedbackClasses} mt-auto`}>{feedbackContent}</div>
    </div>
  );
});
