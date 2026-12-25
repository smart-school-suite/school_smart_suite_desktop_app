import { forwardRef, useEffect, useImperativeHandle, useState } from "react";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

export const InputGroup = forwardRef(
  (
    {
      onChange,
      onValidationChange,
      value,
      placeholder,
      validationSchema,
      step = "1",
      type = "number",
      InputGroupText,
      optional = false,
      className = "",
    },
    ref,
  ) => {
    const [inputValue, setInputValue] = useState(value || "");
    const [inputError, setInputError] = useState("");
    const [isInputTouched, setIsInputTouched] = useState(false);
    const darkMode = useSelector((state) => state.theme.darkMode);
    useEffect(() => {
      setInputValue(value || "");
      if (isInputTouched) {
        validateInput(value || "");
      } else if (!value && optional) {
        onValidationChange(true);
      }
    }, [value, isInputTouched, optional]);

    const validateInput = async (currentValue) => {
      if (
        optional &&
        (currentValue === "" ||
          currentValue === null ||
          currentValue === undefined)
      ) {
        setInputError("");
        onValidationChange(true);
        return true;
      }

      if (!validationSchema) {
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
    };

    const handleInputChange = (e) => {
      const { value: newValue } = e.target;
      setInputValue(newValue);
      onChange(newValue);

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
        if (!inputValue && !optional) {
          setIsInputTouched(true);
          return validateInput(inputValue);
        }
        return true;
      },
    }));

    const feedbackContent =
      isInputTouched && inputError
        ? inputError
        : isInputTouched && !inputError && inputValue && tr("Looks Good!");

    const feedbackClasses = [
      "transition-all font-size-sm",
      isInputTouched && inputError
        ? "invalid-feedback transition-all"
        : isInputTouched && !inputError && inputValue
          ? "valid-feedback transition-all"
          : null,
      isInputTouched && (inputError || (!inputError && inputValue))
        ? "opacity-100 transition-all"
        : "opacity-0 transition-all",
    ]
      .filter(Boolean)
      .join(" ");

    return (
      <div className={`input-container ${className}`.trim()}>
        <div className="input-group position-relative z-0 has-validation">
          <input
            type={type}
            step={step}
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            className={`form-control font-size-sm p-2  ${darkMode ? "dark-mode-input" : null} ${
              isInputTouched && inputError ? "is-invalid" : ""
            } ${
              isInputTouched && !inputError && inputValue !== ""
                ? "is-valid"
                : ""
            }`}
          />
          <span
            className={`${darkMode ? "input-group-text-dark" : null} input-group-text font-size-sm  fw-semibold `}
            id="basic-addon1"
          >
            {InputGroupText}
          </span>
          <div className={`${feedbackClasses} mt-auto`}>{feedbackContent}</div>
        </div>
      </div>
    );
  },
);
