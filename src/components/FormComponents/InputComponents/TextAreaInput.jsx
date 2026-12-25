import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

export const TextAreaInput = forwardRef(
  (
    {
      onChange,
      onValidationChange,
      value,
      placeholder,
      validationSchema,
      optional = false,
      rows = 5,
      className = "",
    },
    ref,
  ) => {
    const [inputValue, setInputValue] = useState(value || "");
    const [inputError, setInputError] = useState("");
    const [isInputTouched, setIsInputTouched] = useState(false);
    const darkMode = useSelector((state) => state.theme.darkMode);

    // 🔹 Validate input
    const validateInput = useCallback(
      async (currentValue) => {
        if (
          optional &&
          (currentValue === "" ||
            currentValue === null ||
            currentValue === undefined)
        ) {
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
          setInputError(translateServer(err.message) || tr("Invalid input"));
          onValidationChange?.(false);
          return false;
        }
      },
      [validationSchema, onValidationChange, optional],
    );

    // 🔹 Sync inputValue with value prop and validate when prop changes
    useEffect(() => {
      if (value !== inputValue) {
        setInputValue(value || "");
        if (value && !isInputTouched) {
          setIsInputTouched(true);
          validateInput(value);
        } else if (!value && optional) {
          setIsInputTouched(false);
          setInputError("");
          onValidationChange?.(true);
        }
      }
    }, [value, optional, validateInput]); // Removed inputValue and isInputTouched from dependencies

    // 🔹 Expose imperative validation trigger
    useImperativeHandle(
      ref,
      () => ({
        triggerValidation: async () => {
          if (!inputValue && !optional) {
            setIsInputTouched(true);
          }
          return validateInput(inputValue);
        },
      }),
      [inputValue, optional, validateInput],
    );

    // 🔹 Handle input change
    const handleInputChange = (e) => {
      const newValue = e.target.value;
      setInputValue(newValue);
      onChange?.(newValue);
      if (isInputTouched) {
        validateInput(newValue);
      }
    };

    // 🔹 Handle focus
    const handleInputFocus = () => {
      setIsInputTouched(true);
      if (inputValue) {
        validateInput(inputValue);
      }
    };

    // 🔹 Handle blur
    const handleInputBlur = () => {
      validateInput(inputValue);
    };

    // 🔹 Feedback helpers
    const feedbackContent =
      isInputTouched && inputError
        ? inputError
        : isInputTouched && !inputError && inputValue
          ? tr("Looks Good!")
          : "";

    const feedbackClasses = [
      "transition-all font-size-sm",
      isInputTouched && inputError
        ? "invalid-feedback"
        : isInputTouched && !inputError && inputValue
          ? "valid-feedback"
          : "",
      isInputTouched && (inputError || (!inputError && inputValue))
        ? "opacity-100"
        : "opacity-0",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={`text-input-container ${className}`.trim()}>
        <textarea
          value={inputValue}
          onChange={handleInputChange}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
          placeholder={placeholder}
          rows={rows}
          className={`form-control font-size-sm p-2 ${
            darkMode ? "dark-mode-input" : ""
          } ${isInputTouched && inputError ? "is-invalid" : ""} ${
            isInputTouched && !inputError && inputValue ? "is-valid" : ""
          }`}
        />
        <div className={`${feedbackClasses} mt-auto`}>{feedbackContent}</div>
      </div>
    );
  },
);
