import * as Yup from "yup";
import { ShieldCheck } from "lucide-react";
import { useRef, useState } from "react";
import { passwordSchema } from "../../ComponentConfig/YupValidationSchema";
import { TextInput } from "../../components/FormComponents/InputComponents";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { SingleSpinner } from "../../components/Spinners/Spinners";
import { useFormError } from "../../hooks/form/useFormError";
import { useChangeSchoolAdminPassword } from "../../hooks/schoolAdmin/useChangeSchoolAdminPassword";

const MIN_LENGTH = 8;
const EMPTY = { current_password: "", new_password: "", new_password_confirmation: "" };

function Field({ label, hint, children }) {
  return (
    <div className="d-flex flex-column gap-1">
      <span className="font-size-sm fw-medium">{label}</span>
      {hint && <span className="text-iron-500 font-size-xs">{hint}</span>}
      {children}
    </div>
  );
}

/**
 * Drawer body to change the signed-in school admin's password: the current
 * password, a new one and its confirmation.
 *
 *   <Drawer ...><ChangePassword handleClose={close} /></Drawer>
 */
export default function ChangePassword({ handleClose }) {
  const [formData, setFormData] = useState(EMPTY);
  const [showPasswords, setShowPasswords] = useState(false);
  const refs = { current_password: useRef(), new_password: useRef(), new_password_confirmation: useRef() };
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError("Couldn't change your password");
  const { mutate: changePassword, isPending } = useChangeSchoolAdminPassword(handleClose);

  const setField = (field) => (value) => {
    clearFormError();
    setFormData((current) => ({ ...current, [field]: value }));
  };
  const ignoreValidity = () => {};

  const schemas = {
    current_password: passwordSchema({ min: MIN_LENGTH, messages: { required: "Enter your current password." } }),
    new_password: passwordSchema({ min: MIN_LENGTH, messages: { required: "Choose a new password." } }).notOneOf(
      [formData.current_password || undefined],
      "Your new password must be different from the current one.",
    ),
    new_password_confirmation: Yup.string()
      .required("Type the new password again.")
      .oneOf([formData.new_password], "The passwords don't match."),
  };

  const save = async () => {
    clearFormError();
    const results = await Promise.all(Object.values(refs).map((ref) => ref.current?.triggerValidation()));
    if (results.some((valid) => valid === false)) {
      setClientError("Check the highlighted fields", ["Fix the fields marked in red, then try again."]);
      return;
    }
    changePassword(
      { current_password: formData.current_password, new_password: formData.new_password },
      { onError: handleServerError },
    );
  };

  const type = showPasswords ? "text" : "password";

  return (
    <div className="d-flex flex-column flex-grow-1 font-size-sm" style={{ minHeight: 0 }}>
      <form
        className="drawer-content d-flex flex-column gap-3 px-3 py-3"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="m-0" />

        <div className="d-flex flex-row align-items-start gap-2 p-2 rounded-3 bg-iron-50 border text-iron-600 font-size-xs">
          <ShieldCheck size={16} className="flex-shrink-0 text-primary-600" aria-hidden="true" />
          <span>Use at least {MIN_LENGTH} characters. A mix of letters, numbers and symbols is harder to guess.</span>
        </div>

        <Field label="Current password">
          <TextInput
            ref={refs.current_password}
            type={type}
            value={formData.current_password}
            onChange={setField("current_password")}
            onValidationChange={ignoreValidity}
            validationSchema={schemas.current_password}
            placeholder="Your current password"
          />
        </Field>

        <Field label="New password" hint={`At least ${MIN_LENGTH} characters.`}>
          <TextInput
            ref={refs.new_password}
            type={type}
            value={formData.new_password}
            onChange={setField("new_password")}
            onValidationChange={ignoreValidity}
            validationSchema={schemas.new_password}
            placeholder="A new password"
          />
        </Field>

        <Field label="Confirm new password">
          <TextInput
            ref={refs.new_password_confirmation}
            type={type}
            value={formData.new_password_confirmation}
            onChange={setField("new_password_confirmation")}
            onValidationChange={ignoreValidity}
            validationSchema={schemas.new_password_confirmation}
            placeholder="Type the new password again"
          />
        </Field>

        <label className="d-inline-flex align-items-center gap-2 text-iron-600 cursor-pointer align-self-start">
          <input
            type="checkbox"
            className="form-check-input m-0"
            checked={showPasswords}
            onChange={(event) => setShowPasswords(event.target.checked)}
          />
          Show passwords
        </label>

        <button type="submit" className="d-none" aria-hidden="true" tabIndex={-1} />
      </form>

      <div className="drawer-footer border-top px-3 py-2">
        <button type="button" className="btn btn-light font-size-sm px-3" onClick={handleClose} disabled={isPending}>
          Cancel
        </button>
        <button
          type="button"
          className="profile-primary-btn border-0 rounded-3 primary-background text-white font-size-sm px-3 d-inline-flex align-items-center gap-2"
          onClick={save}
          disabled={isPending}
        >
          {isPending ? <SingleSpinner /> : "Change password"}
        </button>
      </div>
    </div>
  );
}
