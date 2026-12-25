import { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from "react";
import InputMask from "react-input-mask";
import { useSelector } from "react-redux";
import { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";

export const DateTimeRangeInput = forwardRef(
  (
    {
      startValue,
      endValue,
      onChange,
      onStartDateTimeChange,
      onEndDateTimeChange,
      onStartDateTimeValidationChange,
      onEndDateTimeValidationChange,
      validationSchema,
      placeholderStart = "YYYY-MM-DD HH:MM",
      placeholderEnd = "YYYY-MM-DD HH:MM",
      startDateLabel,
      endDateLabel,
    },
    ref,
  ) => {
    const darkMode = useSelector((state) => state.theme.darkMode);
    const [values, setValues] = useState({
      start_date: startValue || "",
      end_date: endValue || "",
    });
    const [errors, setErrors] = useState({
      start_date: "",
      end_date: "",
    });
    const [touched, setTouched] = useState({
      start_date: false,
      end_date: false,
    });

    // 🔹 Validate start datetime
    const validateStart = useCallback(
      async (value) => {
        if (!validationSchema) {
          onStartDateTimeValidationChange?.(true);
          return true;
        }
        try {
          await validationSchema.fields.start_date.validate(value);
          setErrors((prev) => ({ ...prev, start_date: "" }));
          onStartDateTimeValidationChange?.(true);
          return true;
        } catch (err) {
          setErrors((prev) => ({
            ...prev,
            start_date: translateServer(err.message) || tr("Invalid start date & time"),
          }));
          onStartDateTimeValidationChange?.(false);
          return false;
        }
      },
      [validationSchema, onStartDateTimeValidationChange],
    );

    // 🔹 Validate end datetime
    const validateEnd = useCallback(
      async (value, startDate) => {
        if (!validationSchema) {
          onEndDateTimeValidationChange?.(true);
          return true;
        }
        try {
          await validationSchema.validate(
            { start_date: startDate, end_date: value },
            { abortEarly: false },
          );
          setErrors((prev) => ({ ...prev, end_date: "" }));
          onEndDateTimeValidationChange?.(true);
          return true;
        } catch (err) {
          const endError = err.inner?.find((e) => e.path === "end_date");
          setErrors((prev) => ({
            ...prev,
            end_date: endError ? translateServer(endError.message) : tr("Invalid end date & time"),
          }));
          onEndDateTimeValidationChange?.(false);
          return false;
        }
      },
      [validationSchema, onEndDateTimeValidationChange],
    );

    // Sync values with props and apply validation when props change
    useEffect(() => {
      // Update values only if props have changed
      if (startValue !== values.start_date || endValue !== values.end_date) {
        setValues({
          start_date: startValue || "",
          end_date: endValue || "",
        });

        // Validate only if the value is non-empty and not already touched
        if (startValue && !touched.start_date) {
          setTouched((prev) => ({ ...prev, start_date: true }));
          validateStart(startValue);
        }
        if (endValue && !touched.end_date) {
          setTouched((prev) => ({ ...prev, end_date: true }));
          validateEnd(endValue, startValue || "");
        }
      }
    }, [startValue, endValue, validateStart, validateEnd]); // Removed values and touched from dependencies

    // 🔹 Input change handler
    const handleChange = (field) => (e) => {
      const rawValue = e.target.value;
      setValues((prev) => ({ ...prev, [field]: rawValue }));
      onChange?.({ ...values, [field]: rawValue });

      if (field === "start_date") {
        onStartDateTimeChange?.(rawValue);
        if (touched.start_date) validateStart(rawValue);
        if (touched.end_date && values.end_date)
          validateEnd(values.end_date, rawValue);
      }
      if (field === "end_date") {
        onEndDateTimeChange?.(rawValue);
        if (touched.end_date) validateEnd(rawValue, values.start_date);
      }
    };

    // 🔹 Focus & blur handlers
    const handleFocus = (field) => () => {
      setTouched((prev) => ({ ...prev, [field]: true }));
      if (field === "start_date") validateStart(values.start_date);
      if (field === "end_date") validateEnd(values.end_date, values.start_date);
    };

    const handleBlur = (field) => () => {
      if (field === "start_date") validateStart(values.start_date);
      if (field === "end_date") validateEnd(values.end_date, values.start_date);
    };

    // 🔹 Expose imperative validation triggers
    useImperativeHandle(ref, () => ({
      async preValidateStart() {
        if (!values.start_date) {
          setTouched((prev) => ({ ...prev, start_date: true }));
        }
        return await validateStart(values.start_date);
      },
      async preValidateEnd() {
        if (!values.end_date) {
          setTouched((prev) => ({ ...prev, end_date: true }));
        }
        return await validateEnd(values.end_date, values.start_date);
      },
    }));

    // 🔹 Feedback helpers
    const feedbackClasses = (field) =>
      [
        "transition-all font-size-sm",
        touched[field] && errors[field]
          ? "invalid-feedback"
          : touched[field] && !errors[field] && values[field]
            ? "valid-feedback"
            : null,
        touched[field] && (errors[field] || (!errors[field] && values[field]))
          ? "opacity-100"
          : "opacity-0",
      ]
        .filter(Boolean)
        .join(" ");

    const feedbackMessage = (field) =>
      touched[field] && errors[field]
        ? errors[field]
        : touched[field] && !errors[field] && values[field]
          ? tr("Looks Good!")
          : "";

    return (
      <div className="datetime-range-input d-flex flex-row align-items-center gap-2 w-100">
        {/* Start DateTime */}
        <div className="input-container w-50">
          <label htmlFor="startDateTime" className="font-size-sm">
            {startDateLabel || "Start Date & Time"}
          </label>
          <InputMask
            mask="9999-99-99 99:99"
            maskChar="_"
            value={values.start_date}
            onChange={handleChange("start_date")}
            onFocus={handleFocus("start_date")}
            onBlur={handleBlur("start_date")}
            placeholder={placeholderStart}
            className={`form-control w-100 font-size-sm p-2 ${
              darkMode ? "dark-mode-input" : ""
            } ${touched.start_date && errors.start_date ? "is-invalid" : ""} ${
              touched.start_date && !errors.start_date && values.start_date
                ? "is-valid"
                : ""
            }`}
          />
          <div
            className={`${feedbackClasses("start_date")} font-size-sm mt-auto`}
          >
            {feedbackMessage("start_date")}
          </div>
        </div>

        {/* End DateTime */}
        <div className="input-container w-50">
          <label htmlFor="endDateTime" className="font-size-sm">
            {endDateLabel || "End Date & Time"}
          </label>
          <InputMask
            mask="9999-99-99 99:99"
            maskChar="_"
            value={values.end_date}
            onChange={handleChange("end_date")}
            onFocus={handleFocus("end_date")}
            onBlur={handleBlur("end_date")}
            placeholder={placeholderEnd}
            className={`form-control w-100 font-size-sm p-2 ${
              darkMode ? "dark-mode-input" : ""
            } ${touched.end_date && errors.end_date ? "is-invalid" : ""} ${
              touched.end_date && !errors.end_date && values.end_date
                ? "is-valid"
                : ""
            }`}
          />
          <div
            className={`${feedbackClasses("end_date")} font-size-sm mt-auto`}
          >
            {feedbackMessage("end_date")}
          </div>
        </div>
      </div>
    );
  },
);
