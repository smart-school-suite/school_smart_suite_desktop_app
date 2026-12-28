import { ArrowLeft, ChevronRight, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Button from "../../components/Buttons/Button";
import EmptyState from "../../components/errors/EmptyState";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { PhoneNumberInput, TextInput } from "../../components/FormComponents/InputComponents";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import TeacherPerson from "../../components/Teacher/TeacherPerson";
import TeachingLevelPicker from "../../components/Teacher/TeachingLevelPicker";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import { useAssignExistingTeacher } from "../../hooks/teacher/useAssignExistingTeacher";
import { useGetSchoolTeachers } from "../../hooks/teacher/useGetSchoolTeachers";
import { useLookupTeacher } from "../../hooks/teacher/useLookupTeacher";
import T, { tr } from "../../i18n/T";
import { isValidationSuccessful, validateRefs } from "../../utils/form";
import { emailValidationSchema, phoneValidationSchema } from "../../utils/validation";

const SOURCES = [
  { key: "school", get label() { return tr("From our school"); } },
  { key: "other", get label() { return tr("From another institution"); } },
];

/** The teachers of the school's other branches; clicking one picks them. */
function SchoolTeachers({ onPick, onSearchByEmail }) {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search.trim(), 250);
  const { data, isLoading, error, refetch } = useGetSchoolTeachers(debouncedSearch);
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
        <RectangleSkeleton width="100%" height="12rem" />
      ) : error ? (
        <EmptyState
          mascot="error"
          title={tr("Unable to load teachers")}
          height="16rem"
          mascotHeight="6rem"
          actions={<Button variant="outline" onClick={() => refetch()}><T>Try again</T></Button>}
        />
      ) : teachers.length === 0 ? (
        <EmptyState
          mascot={debouncedSearch ? "notFound" : "empty"}
          title={debouncedSearch ? tr("No teacher of your other branches matches.") : tr("No teachers to add from your other branches")}
          description={tr("If they teach in another institution, find them by e-mail and phone number.")}
          height="16rem"
          mascotHeight="6rem"
          actions={<Button variant="secondary" onClick={onSearchByEmail}><T>Find by e-mail</T></Button>}
        />
      ) : (
        teachers.map((teacher) => (
          <button
            key={teacher.id}
            type="button"
            className="teacher-card teacher-card--selectable p-2 w-100 h-auto"
            onClick={() => onPick(teacher)}
          >
            <TeacherPerson teacher={teacher}>
              <ChevronRight size={18} className="text-iron-400 flex-shrink-0" />
            </TeacherPerson>
          </button>
        ))
      )}
    </div>
  );
}

/** Finds one person by the e-mail and phone number of their account. */
function FindByContact({ onPick, onRegisterNew, showError, clearError, onServerError }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [isUnknown, setIsUnknown] = useState(false);
  const emailRef = useRef(null);
  const phoneRef = useRef(null);
  const { mutate: lookup, isPending } = useLookupTeacher();

  const change = (setter) => (value) => {
    clearError();
    setIsUnknown(false);
    setter(value);
  };

  const find = async (event) => {
    event.preventDefault();
    clearError();
    setIsUnknown(false);
    const valid = isValidationSuccessful(await validateRefs({ email: emailRef.current, phone: phoneRef.current }));
    if (!valid || isPending) return;
    lookup(
      { email: email.trim(), phone },
      {
        onError: onServerError,
        onSuccess: ({ data }) => {
          if (data.status === "existing") onPick(data.teacher);
          else if (data.status === "new") setIsUnknown(true);
          else if (data.status === "in_branch") showError(tr("{{name}} already works in this branch.", { name: data.teacher.name }));
          else {
            showError(
              tr("The phone number doesn't match this teacher account."),
              tr("Ask them which phone number is on their account, and try again."),
            );
          }
        },
      },
    );
  };

  return (
    <form className="d-flex flex-column gap-2" onSubmit={find} noValidate>
      <span className="text-iron-500">
        <T>Enter the e-mail and phone number of their teacher account. Both must match, so the right person is added.</T>
      </span>
      <div className="row g-2">
        <div className="col-6">
          <span className="fw-semibold"><T>E-mail</T></span>
          <TextInput
            type="email"
            value={email}
            onChange={change(setEmail)}
            placeholder={"e.g example@gmail.com"}
            validationSchema={emailValidationSchema({ required: true })}
            ref={emailRef}
          />
        </div>
        <div className="col-6">
          <span className="fw-semibold"><T>Phone Number</T></span>
          <PhoneNumberInput
            value={phone}
            onChange={change(setPhone)}
            validationSchema={phoneValidationSchema({
              optional: false,
              prefixes: ["6", "2"],
              messages: { required: tr("Phone Number Required") },
            })}
            ref={phoneRef}
          />
        </div>
      </div>
      <Button type="submit" variant="outline" icon={Search} loading={isPending} className="align-self-start">
        <T>Find teacher</T>
      </Button>
      {isUnknown && (
        <div className="border rounded-3 p-2 d-flex flex-row align-items-center justify-content-between gap-3" role="status">
          <span className="d-flex flex-column">
            <span className="fw-semibold"><T>No teacher account uses this e-mail</T></span>
            <span className="text-iron-500"><T>Check it, or register them as a new teacher.</T></span>
          </span>
          <Button variant="secondary" className="flex-shrink-0" onClick={() => onRegisterNew({ email: email.trim(), phone })}>
            <T>Register as new</T>
          </Button>
        </div>
      )}
    </form>
  );
}

/**
 * Adds someone who already has a teacher account to this branch: first who,
 * then the levels they teach here. `found` is a teacher already identified by
 * the registration form.
 */
function AddExistingTeacher({ handleClose, onBack, found, onRegisterNew }) {
  const [source, setSource] = useState("school");
  const [person, setPerson] = useState(found ?? null);
  // null until changed: then the levels they teach in the other branches are suggested.
  const [chosenLevels, setChosenLevels] = useState(null);
  const [showMissing, setShowMissing] = useState(false);
  const { data: levels } = useGetLevels();
  const { mutate, isPending } = useAssignExistingTeacher(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } = useFormError(
    tr("Failed To Add Teacher"),
  );

  const offered = new Set((levels?.data ?? []).map((level) => level.id));
  const suggested = (person?.levels ?? []).map((level) => level.id).filter((id) => offered.has(id));
  const levelIds = chosenLevels ?? suggested;

  const pick = (teacher) => {
    clearFormError();
    setPerson(teacher);
    setChosenLevels(null);
    setShowMissing(false);
  };
  useEffect(() => {
    if (found) pick(found);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [found]);

  const handleSubmit = () => {
    clearFormError();
    if (levelIds.length === 0) {
      setShowMissing(true);
      return;
    }
    mutate(
      {
        ...(person.id ? { teacher_id: person.id } : { email: person.email, phone: person.phone }),
        allowed_level_ids: levelIds,
      },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <div className="drawer-content p-2 d-flex flex-column gap-2">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="" />
        {person ? (
          <>
            <div className="teacher-card p-2 h-auto">
              <TeacherPerson teacher={person}>
                <Button variant="secondary" size="sm" onClick={() => pick(null)} disabled={isPending}><T>Change</T></Button>
              </TeacherPerson>
            </div>
            <div className="d-flex flex-column gap-1">
              <TeachingLevelPicker
                value={levelIds}
                onChange={(ids) => {
                  clearFormError();
                  setChosenLevels(ids);
                }}
                invalid={showMissing}
              />
              {chosenLevels === null && suggested.length > 0 && (
                <span className="font-size-xs text-iron-500">
                  <T>Suggested from the levels they teach in your other branches.</T>
                </span>
              )}
            </div>
            <ul className="m-0 ps-3 text-iron-500 d-flex flex-column gap-1">
              <li><T>They sign in with the same account. Their account is activated separately for this branch.</T></li>
              <li>
                {person.qualifications?.length > 0
                  ? tr("The qualifications recorded in your other branches are copied.")
                  : tr("You can add their qualifications afterwards, by editing the teacher.")}
              </li>
              <li><T>Timetables take their lessons in other branches into account.</T></li>
            </ul>
          </>
        ) : (
          <>
            <div className="d-flex flex-row gap-2" role="group" aria-label={tr("Where they teach now")}>
              {SOURCES.map(({ key, label }) => (
                <Button
                  key={key}
                  variant={source === key ? "soft" : "ghost"}
                  aria-pressed={source === key}
                  onClick={() => {
                    clearFormError();
                    setSource(key);
                  }}
                >
                  {label}
                </Button>
              ))}
            </div>
            {source === "school" ? (
              <SchoolTeachers onPick={pick} onSearchByEmail={() => setSource("other")} />
            ) : (
              <FindByContact
                onPick={pick}
                onRegisterNew={onRegisterNew}
                showError={setClientError}
                clearError={clearFormError}
                onServerError={handleServerError}
              />
            )}
          </>
        )}
      </div>
      <div className="drawer-footer border-top p-2 justify-content-between">
        <Button variant="ghost" icon={ArrowLeft} onClick={onBack} disabled={isPending}><T>Back</T></Button>
        {person && <Button onClick={handleSubmit} loading={isPending}><T>Add to this branch</T></Button>}
      </div>
    </>
  );
}

export default AddExistingTeacher;
