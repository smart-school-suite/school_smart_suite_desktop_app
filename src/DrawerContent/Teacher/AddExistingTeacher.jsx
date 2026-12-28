import { useState } from "react";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { PhoneNumberInput, TextInput } from "../../components/FormComponents/InputComponents";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import { useAssignExistingTeacher } from "../../hooks/teacher/useAssignExistingTeacher";
import { useGetSchoolTeachers } from "../../hooks/teacher/useGetSchoolTeachers";
import T, { tr } from "../../i18n/T";
import { emailValidationSchema, phoneValidationSchema } from "../../utils/validation";

const SOURCES = {
  school: { get label() { return tr("From our school"); } },
  other: { get label() { return tr("From another institution"); } },
};

/** The teachers of the school's other branches, one of which can be picked. */
function SchoolTeachers({ selectedId, onSelect }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 250);
  const { data, isLoading, error } = useGetSchoolTeachers(debouncedSearch);
  const teachers = data?.data ?? [];

  return (
    <div className="d-flex flex-column gap-2">
      <SearchInput
        placeholder={tr("Search by name or e-mail")}
        value={search}
        onChange={(value) => setSearch(value ?? "")}
        enableShortcut={false}
      />
      {isLoading ? (
        <RectangleSkeleton width="100%" height="10rem" />
      ) : error ? (
        <span className="text-red-700"><T>Unable to load teachers</T></span>
      ) : teachers.length === 0 ? (
        <span className="border rounded-3 p-2 text-iron-500">
          {debouncedSearch
            ? tr("No teacher of your other branches matches.")
            : tr("Every teacher of your other branches already works here.")}
        </span>
      ) : (
        <div className="d-flex flex-column gap-1 scroll-bar-sm" style={{ maxHeight: "18rem", overflowY: "auto" }}>
          {teachers.map((teacher) => (
            <label
              key={teacher.id}
              className={`border rounded-3 p-2 d-flex flex-row align-items-center gap-2 pointer-cursor ${
                selectedId === teacher.id ? "primary-background-50" : ""
              }`}
            >
              <input
                type="radio"
                name="existing-teacher"
                checked={selectedId === teacher.id}
                onChange={() => onSelect(teacher.id)}
              />
              <span className="d-flex flex-column overflow-hidden">
                <span className="fw-semibold text-truncate">{teacher.name}</span>
                <span className="font-size-xs text-iron-500 text-truncate">{teacher.email}</span>
                <span className="font-size-xs text-iron-500 text-truncate">
                  {tr("Works in {{branches}}", { branches: teacher.branches.map((branch) => branch.name).join(", ") })}
                </span>
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Adds someone who already has a teacher account to this branch: a teacher of
 * the school's other branches, or anyone by the e-mail and phone number of
 * their account. The levels are this branch's own.
 */
function AddExistingTeacher({ handleClose }) {
  const [source, setSource] = useState("school");
  const [teacherId, setTeacherId] = useState(null);
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [levelIds, setLevelIds] = useState([]);
  const { data: levels, isLoading: isLevelLoading, error: levelError } = useGetLevels();
  const { mutate, isPending } = useAssignExistingTeacher(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } = useFormError(
    tr("Failed To Add Teacher"),
  );

  // The banner goes as soon as the form changes.
  const change = (setter) => (value) => {
    clearFormError();
    setter(value);
  };
  const toggleLevel = (id) =>
    change(setLevelIds)((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));

  const handleSubmit = () => {
    clearFormError();
    const missing = [
      source === "school" && !teacherId && tr("Choose a teacher."),
      source === "other" && !(email.trim() && phone) && tr("Enter their e-mail and phone number."),
      levelIds.length === 0 && tr("Select at least one teaching level."),
    ].filter(Boolean);
    if (missing.length) {
      setClientError(tr("Check the form"), missing);
      return;
    }
    mutate(
      {
        ...(source === "school" ? { teacher_id: teacherId } : { email: email.trim(), phone }),
        allowed_level_ids: levelIds,
      },
      { onError: handleServerError },
    );
  };

  return (
    <div className="font-size-sm d-flex flex-column gap-3 pt-2" style={{ flex: 1, minHeight: 0 }}>
      <div className="drawer-content px-2 d-flex flex-column gap-3">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />
        <div className="d-flex flex-row gap-2" role="group">
          {Object.entries(SOURCES).map(([key, option]) => (
            <Button
              key={key}
              variant={source === key ? "soft" : "ghost"}
              aria-pressed={source === key}
              onClick={() => change(setSource)(key)}
            >
              {option.label}
            </Button>
          ))}
        </div>

        {source === "school" ? (
          <SchoolTeachers selectedId={teacherId} onSelect={change(setTeacherId)} />
        ) : (
          <div className="d-flex flex-column gap-2">
            <span className="text-iron-500">
              <T>Enter the e-mail and phone number of their teacher account. Both must match, so the right person is added.</T>
            </span>
            <div>
              <span className="fw-semibold"><T>E-mail</T></span>
              <TextInput
                type="email"
                value={email}
                onChange={change(setEmail)}
                placeholder={"e.g example@gmail.com"}
                validationSchema={emailValidationSchema({ required: true })}
              />
            </div>
            <div>
              <span className="fw-semibold"><T>Phone Number</T></span>
              <PhoneNumberInput
                value={phone}
                onChange={change(setPhone)}
                validationSchema={phoneValidationSchema({
                  optional: false,
                  prefixes: ["6", "2"],
                  messages: { required: tr("Phone Number Required") },
                })}
              />
            </div>
          </div>
        )}

        <div className="d-flex flex-column gap-2">
          <span className="fw-semibold"><T>Levels they may teach here</T></span>
          {isLevelLoading ? (
            <RectangleSkeleton width="100%" height="5vh" />
          ) : levelError ? (
            <span className="text-red-700">
              <T>An error occurred when fetching levels. Please try refreshing
                  again.</T>
            </span>
          ) : (
            <div className="d-flex flex-row flex-wrap gap-2">
              {levels?.data?.map((level) => (
                <button
                  key={level.id}
                  type="button"
                  aria-pressed={levelIds.includes(level.id)}
                  onClick={() => toggleLevel(level.id)}
                  className={`font-size-sm px-3 py-2 border rounded-pill ${
                    levelIds.includes(level.id) ? "primary-background-100 color-primary" : "bg-transparent"
                  }`}
                >
                  {level.name}
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="font-size-xs text-iron-500">
          <T>They sign in with the same account. Their account is activated separately for this branch.</T>
        </span>
      </div>
      <div className="mt-auto d-flex flex-column">
        <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
        <div className="d-flex flex-row align-items-center justify-content-between p-2">
          <Button variant="ghost" onClick={() => handleClose()} disabled={isPending}>
            <T>Cancel</T>
          </Button>
          <Button onClick={handleSubmit} loading={isPending}><T>Add Teacher</T></Button>
        </div>
      </div>
    </div>
  );
}

export default AddExistingTeacher;
