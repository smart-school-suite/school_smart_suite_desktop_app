import { Check, ChevronDown, CircleCheck, Dot, GraduationCap, Layers, Mars, Plus, SearchX, UserRound, Users, Venus } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as Yup from "yup";
import { ageFromDateOfBirth, dateOfBirthSchema, emailValidationSchema, nameSchema } from "../../utils/validation";
import {
  FlowFooter,
  FlowNote,
  FlowSkeleton,
  FlowStep,
  matchesQuery,
} from "../../components/CreationFlow/CreationFlow";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import EmptyState from "../../components/errors/EmptyState";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import QueryErrorState from "../../components/errors/QueryErrorState";
import { DateInput, TextInput } from "../../components/FormComponents/InputComponents";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import EmailSuggestions from "../../components/FormComponents/EmailSuggestions";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useFormError } from "../../hooks/form/useFormError";
import { useCreateStudent } from "../../hooks/student/useCreateStudent";
import { useGetStudentCreationOptions } from "../../hooks/student/useGetStudentCreationOptions";
import Button from "../../components/Buttons/Button";
import "../../styles/formLayout.css";
import T, { tr } from "../../i18n/T";
import { translateName } from "../../i18n/serverText";

/*
 * Add students in two steps: pick the specialty they are admitted into,
 * then add them one after another ("Save & add another"). The batch, the
 * source and the gender stay selected between students; the guardian is
 * cleared because it is rarely shared.
 */

const STEPS = ["Specialty", "Student"];
const DEFAULT_DOMAINS = ["gmail.com", "yahoo.com", "icloud.com", "outlook.com"];
const EMPTY_STUDENT = {
  first_name: "",
  last_name: "",
  name: "",
  email: "",
  matricule: "",
  DOB: "",
  guardian: null,
  relationship_id: null,
};

const ignore = () => {};
const studentsLabel = (count) => `${count} ${count === 1 ? "student" : "students"}`;
const fullNameOf = (student) => [student.first_name.trim(), student.last_name.trim()].filter(Boolean).join(" ");
const matches = (specialty, query) =>
  matchesQuery([specialty.specialty_name, specialty.level_name, specialty.department_name], query);

/** A specialty to choose, with its level and department; `aside` replaces the student count. */
export function SpecialtyCard({ specialty, selected, onSelect, aside }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-pressed={selected}
      onClick={() => onSelect(specialty.id)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(specialty.id);
        }
      }}
      // Soft border on the card surface in both themes (no glow, which showed as a halo in dark mode); the
      // chosen card gets the primary border the choice tiles use.
      className={`rounded-4 p-2 d-flex flex-row align-items-center justify-content-between gap-2 ${
        selected ? "" : "semester-choice border"
      }`}
      style={{
        backgroundColor: "var(--surface-card, #fff)",
        ...(selected && { border: "1px solid var(--primary-color-500)" }),
      }}
    >
      <div className="d-flex align-items-center gap-2 overflow-hidden">
        <div
          className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
          style={{ height: "2.5rem", width: "2.5rem" }}
        >
          <GraduationCap size={16} />
        </div>
        <div className="d-flex flex-column overflow-hidden">
          <span className="fw-semibold text-truncate">{specialty.specialty_name}</span>
          <div className="d-flex align-items-center text-iron-400 font-size-xs overflow-hidden">
            <span className="text-nowrap">{specialty.level_name ?? "-"}</span>
            {specialty.department_name && (
              <>
                <Dot size={14} className="flex-shrink-0" />
                <span className="text-truncate" title={specialty.department_name}>
                  {specialty.department_name}
                </span>
              </>
            )}
          </div>
        </div>
      </div>
      {selected ? (
        <CircleCheck size={16} className="text-primary-500 flex-shrink-0" />
      ) : (
        <span className="font-size-xs text-iron-400 text-nowrap">{aside ?? studentsLabel(specialty.students_count ?? 0)}</span>
      )}
    </div>
  );
}

/** Single-choice pills for short lists (gender, relationship, batch). */
export function ChoiceChips({ items, value, onChange, disabled, allowClear = false }) {
  return (
    <div className="d-flex flex-wrap gap-2">
      {items.map((item) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            title={item.description ?? ""}
            onClick={() => onChange(active && allowClear ? null : item.id)}
            className={`semester-choice d-inline-flex align-items-center gap-1 rounded-pill border px-3 py-1 font-size-xs text-capitalize ${
              active ? "semester-choice--selected text-primary-600" : ""
            }`}
          >
            {active && <Check size={12} strokeWidth={2} />}
            {item.name}
          </button>
        );
      })}
    </div>
  );
}

const genderIcon = (name) => {
  const value = String(name ?? "").toLowerCase();
  if (value.startsWith("f")) return Venus;
  if (value.startsWith("m")) return Mars;
  return UserRound;
};

/** Two (or more) big tiles with the sex symbol; one is always selected. */
function GenderTiles({ items, value, onChange, disabled }) {
  return (
    <div className="d-flex gap-2">
      {items.map((item) => {
        const active = item.id === value;
        const Icon = genderIcon(item.name);
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            style={{ flex: "1 1 0", minWidth: 0 }}
            className={`semester-choice d-flex align-items-center gap-2 rounded-3 border p-2 text-start ${
              active ? "semester-choice--selected" : ""
            }`}
          >
            <span
              className={`d-grid place-items-center rounded-circle flex-shrink-0 ${
                active ? "primary-background text-white" : "bg-iron-50 text-iron-500"
              }`}
              style={{ height: "1.75rem", width: "1.75rem" }}
            >
              <Icon size={15} strokeWidth={2} />
            </span>
            <span className={`fw-medium text-capitalize ${active ? "text-primary-600" : ""}`}>{item.name}</span>
            {active && <Check size={14} strokeWidth={2} className="text-primary-600 ms-auto" />}
          </button>
        );
      })}
    </div>
  );
}

/** Intake batches as tiles; the newest (first) is tagged. */
export function BatchTiles({ items, value, onChange, disabled }) {
  return (
    <div className="semester-choices d-grid gap-2">
      {items.map((item, index) => {
        const active = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            aria-pressed={active}
            onClick={() => onChange(item.id)}
            className={`semester-choice d-flex align-items-center gap-2 rounded-3 border p-2 text-start overflow-hidden ${
              active ? "semester-choice--selected" : ""
            }`}
          >
            <Layers size={15} strokeWidth={1.75} className={`flex-shrink-0 ${active ? "text-primary-600" : "text-iron-400"}`} />
            <span className="d-flex flex-column overflow-hidden">
              <span className={`fw-medium text-truncate ${active ? "text-primary-600" : ""}`}>{item.name}</span>
              {index === 0 && <span className="font-size-xs text-iron-400"><T>Newest</T></span>}
            </span>
            {active && <Check size={14} strokeWidth={2} className="text-primary-600 ms-auto flex-shrink-0" />}
          </button>
        );
      })}
    </div>
  );
}

function AddedList({ students, open, onToggle }) {
  if (!students.length) return null;
  return (
    <div className="d-flex flex-column gap-1 rounded-3 border p-2 font-size-xs" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
      <button
        type="button"
        className="d-flex align-items-center justify-content-between gap-2 border-0 transparent-bg p-0 text-iron-600"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="d-flex align-items-center gap-1">
          <Check size={13} strokeWidth={1.75} className="text-fern-600" />
          <T>Added now</T> <span className="fw-semibold text-iron-700">{studentsLabel(students.length)}</span>
        </span>
        <ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <ul className="m-0 ps-4 text-iron-500 d-flex flex-column gap-1">
          {students.map((student) => (
            <li key={student.email}>
              <span className="fw-medium text-iron-700">{student.name}</span> · {student.email}
              {student.matricule ? ` · ${student.matricule}` : ""}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Field({ label, optional, children }) {
  return (
    <div className="d-flex flex-column gap-1">
      <label className="font-size-sm">
        {label} {optional && <span className="text-iron-400">(optional)</span>}
      </label>
      {children}
    </div>
  );
}

function CreateStudent({ handleClose }) {
  const navigate = useNavigate();
  const firstNameRef = useRef();
  const lastNameRef = useRef();
  const nameRef = useRef();
  const emailRef = useRef();
  const matriculeRef = useRef();
  const dobRef = useRef();
  const guardianRef = useRef();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);

  const { data, isLoading, error, refetch } = useGetStudentCreationOptions();
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Couldn't add the student"));

  const [step, setStep] = useState(1);
  const [specialtyId, setSpecialtyId] = useState(null);
  const [student, setStudent] = useState(EMPTY_STUDENT);
  // Kept between students of the same intake.
  const [shared, setShared] = useState({ batch_id: undefined, gender_id: null, source_id: null });
  const [formKey, setFormKey] = useState(0);
  const [added, setAdded] = useState([]);
  const [openList, setOpenList] = useState(false);
  const [guardianError, setGuardianError] = useState("");

  const { mutate: createStudent, isPending } = useCreateStudent(null);

  const options = data?.data;
  const specialties = useMemo(() => options?.specialties ?? [], [options]);
  const batches = options?.batches ?? [];
  const guardians = options?.guardians ?? [];
  const genders = options?.genders ?? [];
  const relationships = options?.relationships ?? [];
  const sources = options?.sources ?? [];
  const domains = options?.email_domains?.length ? options.email_domains : DEFAULT_DOMAINS;
  const visibleSpecialties = useMemo(
    () => specialties.filter((item) => matches(item, debouncedQuery)),
    [specialties, debouncedQuery],
  );

  const specialty = specialties.find((item) => item.id === specialtyId) ?? null;
  const batchId = shared.batch_id === undefined ? batches[0]?.id ?? null : shared.batch_id;
  const batch = batches.find((item) => item.id === batchId) ?? null;
  // The first gender is selected until another is picked.
  const genderId = shared.gender_id ?? genders[0]?.id ?? null;
  const addedHere = added.filter((item) => item.specialty_id === specialtyId);

  // What is already used, at the school or in this session.
  const takenEmails = useMemo(
    () => new Set([...(options?.taken?.emails ?? []), ...added.map((item) => item.email)]),
    [options, added],
  );
  const takenMatricules = useMemo(
    () => new Set([...(options?.taken?.matricules ?? []), ...added.map((item) => item.matricule).filter(Boolean)]),
    [options, added],
  );
  const takenNames = useMemo(
    () => new Set([...(options?.taken?.names ?? []), ...added.map((item) => item.name.toLowerCase())]),
    [options, added],
  );

  const schemas = useMemo(
    () => ({
      first: nameSchema({ min: 2, max: 50, required: true, messages: { required: tr("First name required") } }),
      last: nameSchema({ min: 2, max: 50, required: true, messages: { required: tr("Last name required") } }),
      name: nameSchema({ min: 2, max: 150, required: false }),
      email: emailValidationSchema({ required: true }).test(
        "free",
        () => tr("Another student already uses this email"),
        (value) => !value || !takenEmails.has(String(value).trim().toLowerCase()),
      ),
      matricule: Yup.string()
        .trim()
        .max(50, tr("At most 50 characters"))
        .matches(/^[A-Za-z0-9/_-]*$/, tr("Letters, numbers, - / and _ only"))
        .test(
          "free",
          () => tr("Another student already has this matricule"),
          (value) => !value || !takenMatricules.has(String(value).trim().toUpperCase()),
        ),
      dob: dateOfBirthSchema(),
    }),
    [takenEmails, takenMatricules],
  );

  const autoName = fullNameOf(student);
  const finalName = student.name.trim() || autoName;
  const email = student.email.trim().toLowerCase();
  const matricule = student.matricule.trim().toUpperCase();
  const emailTaken = Boolean(email) && takenEmails.has(email);
  const matriculeTaken = Boolean(matricule) && takenMatricules.has(matricule);
  const nameTaken = Boolean(finalName) && takenNames.has(finalName.toLowerCase());

  const fieldsOk =
    schemas.first.isValidSync(student.first_name) &&
    schemas.last.isValidSync(student.last_name) &&
    (!student.name.trim() || schemas.name.isValidSync(student.name)) &&
    schemas.email.isValidSync(student.email) &&
    schemas.matricule.isValidSync(student.matricule) &&
    schemas.dob.isValidSync(student.DOB) &&
    Boolean(genderId && batchId && student.guardian && student.relationship_id) &&
    !emailTaken &&
    !matriculeTaken &&
    !nameTaken;

  const formEmpty =
    !student.first_name && !student.last_name && !student.email && !student.matricule && !student.DOB && !student.guardian;
  const age = schemas.dob.isValidSync(student.DOB) ? ageFromDateOfBirth(student.DOB) : null;
  const canFinish = step === 2 && addedHere.length > 0 && formEmpty;
  const canContinue = step === 1 ? Boolean(specialty) : canFinish || (Boolean(specialty) && fieldsOk && !isPending);

  const update = (field, value) => {
    clearFormError();
    setStudent((current) => ({ ...current, [field]: value }));
  };
  const updateShared = (field, value) => {
    clearFormError();
    setShared((current) => ({ ...current, [field]: value }));
  };

  const goTo = (path) => {
    handleClose?.();
    navigate(path);
  };

  const missingChoice = () => {
    if (!genderId) return tr("Pick the student's gender.");
    if (!batchId) return tr("Pick the student batch.");
    if (!student.guardian) return tr("Pick the guardian.");
    if (!student.relationship_id) return tr("Pick how the guardian is related to the student.");
    return null;
  };

  const submit = async (addAnother) => {
    const checks = await Promise.all([
      firstNameRef.current?.triggerValidation(),
      lastNameRef.current?.triggerValidation(),
      nameRef.current?.triggerValidation(),
      emailRef.current?.triggerValidation(),
      matriculeRef.current?.triggerValidation(),
      dobRef.current?.triggerValidation(),
      guardianRef.current?.triggerValidation(),
    ]);
    const missing = missingChoice();
    if (!specialty || checks.some((ok) => ok === false) || missing) {
      setClientError(tr("Almost there"), missing ?? tr("Check the highlighted fields."));
      return;
    }
    if (emailTaken || matriculeTaken || nameTaken) {
      setClientError(
        tr("Already used"),
        emailTaken
          ? tr("Another student already uses this email.")
          : matriculeTaken
            ? tr("Another student already has this matricule.")
            : tr("A student with this exact name already exists. Add a middle name to tell them apart."),
      );
      return;
    }
    clearFormError();
    const payload = {
      first_name: student.first_name.trim(),
      last_name: student.last_name.trim(),
      name: finalName,
      email,
      matricule: matricule || null,
      DOB: student.DOB.trim(),
      specialty_id: specialty.id,
      student_batch_id: batchId,
      gender_id: genderId,
      guardian_id: student.guardian.id,
      relationship_id: student.relationship_id,
      student_source_id: shared.source_id,
    };
    createStudent(payload, {
      onError: handleServerError,
      onSuccess: () => {
        if (!addAnother) {
          handleClose?.();
          return;
        }
        setAdded((list) => [
          ...list,
          { specialty_id: specialty.id, name: payload.name, email: payload.email, matricule: payload.matricule },
        ]);
        setStudent(EMPTY_STUDENT);
        setFormKey((key) => key + 1);
        setOpenList(true);
      },
    });
  };

  const goBack = () => {
    clearFormError();
    if (step === 1) handleClose?.();
    else setStep(step - 1);
  };

  const goNext = () => {
    if (!canContinue) return;
    clearFormError();
    if (step < STEPS.length) setStep(step + 1);
    else if (canFinish) handleClose?.();
    else submit(false);
  };

  if (isLoading) return <FlowSkeleton />;
  if (error) {
    return (
      <div className="p-2">
        <QueryErrorState error={error} fallbackTitle={tr("Couldn't load the student options")} onRetry={refetch} />
      </div>
    );
  }

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pe-1 pt-2 pb-2 d-flex flex-column gap-3 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />

        {step === 1 && (
          <FlowStep
            number={1}
            total={STEPS.length}
            title={tr("Which specialty are they joining?")}
            tip={tr("Add several students to one specialty in a row.")}
          >
            {specialties.length ? (
              <div className="d-flex flex-column gap-2">
                <SearchInput placeholder={tr("Search specialty, level or department...")} value={query} onChange={setQuery} />
                {visibleSpecialties.length ? (
                  visibleSpecialties.map((item) => (
                    <SpecialtyCard
                      key={item.id}
                      specialty={item}
                      selected={item.id === specialtyId}
                      onSelect={(id) => {
                        clearFormError();
                        setSpecialtyId(id);
                      }}
                    />
                  ))
                ) : (
                  <EmptyState
                    mascot="notFound"
                    title={tr("No matching specialties")}
                    description={tr("Nothing matches \"{{query}}\".", { query: debouncedQuery })}
                    height="30dvh"
                    mascotHeight="6rem"
                    actions={<Button variant="secondary" icon={SearchX} onClick={() => setQuery("")}><T>Clear search</T></Button>}
                  />
                )}
                <Button variant="link" className="align-self-start" onClick={() => goTo("/specialties")}>
                  <Plus size={13} strokeWidth={1.75} />
                  <T>Can't find it? Create a specialty</T>
                </Button>
              </div>
            ) : (
              <EmptyState
                mascot="empty"
                title={tr("No active specialties")}
                description={tr("Students are admitted into a specialty.")}
                height="40dvh"
                mascotHeight="7rem"
                actions={<Button icon={Plus} onClick={() => goTo("/specialties")}><T>Create a specialty</T></Button>}
              />
            )}
          </FlowStep>
        )}

        {step === 2 && specialty && (
          <FlowStep
            number={2}
            total={STEPS.length}
            title={addedHere.length ? tr("Next student") : tr("Student")}
            context={[specialty.specialty_name, specialty.level_name].filter(Boolean).join(" · ")}
          >
            <div className="d-flex flex-column gap-3">
              <AddedList students={addedHere} open={openList} onToggle={() => setOpenList(!openList)} />

              <div key={formKey} className="form-layout gap-3">
                <div className="form-layout__section gap-2">
                  <span className="form-layout__heading mb-0"><T>Student</T></span>
                  <div className="d-flex gap-2">
                    <div className="w-50">
                      <Field label={tr("First name")}>
                        <TextInput
                          ref={firstNameRef}
                          placeholder="e.g. Jane"
                          value={student.first_name}
                          onChange={(value) => update("first_name", value)}
                          validationSchema={schemas.first}
                          onValidationChange={ignore}
                        />
                      </Field>
                    </div>
                    <div className="w-50">
                      <Field label={tr("Last name")}>
                        <TextInput
                          ref={lastNameRef}
                          placeholder="e.g. Doe"
                          value={student.last_name}
                          onChange={(value) => update("last_name", value)}
                          validationSchema={schemas.last}
                          onValidationChange={ignore}
                        />
                      </Field>
                    </div>
                  </div>
                  <Field label={tr("Full name")} optional>
                    <TextInput
                      ref={nameRef}
                      placeholder={autoName || tr("First and last name")}
                      value={student.name}
                      onChange={(value) => update("name", value)}
                      validationSchema={schemas.name}
                      onValidationChange={ignore}
                    />
                    {nameTaken ? (
                      <FlowNote>A student named {finalName} already exists. Add a middle name to tell them apart.</FlowNote>
                    ) : (
                      autoName && !student.name && <FlowNote>Saved as "{autoName}". Type here to add a middle name.</FlowNote>
                    )}
                  </Field>
                  <Field label={tr("Date of birth")}>
                    <DateInput
                      ref={dobRef}
                      value={student.DOB}
                      onChange={(value) => update("DOB", value)}
                      validationSchema={schemas.dob}
                      onValidationChange={ignore}
                    />
                    {age !== null && (
                      <FlowNote>{age === 1 ? tr("1 year old") : tr("{{count}} years old", { count: age })}</FlowNote>
                    )}
                  </Field>
                </div>

                <div className="form-layout__section gap-2">
                  <span className="form-layout__heading mb-0"><T>Contact</T></span>
                  <Field label={tr("Email")}>
                    <TextInput
                      ref={emailRef}
                      type="email"
                      placeholder="e.g. jane.doe@gmail.com"
                      value={student.email}
                      onChange={(value) => update("email", value)}
                      validationSchema={schemas.email}
                      onValidationChange={ignore}
                    />
                    <EmailSuggestions
                      value={student.email}
                      domains={domains}
                      firstName={student.first_name}
                      lastName={student.last_name}
                      onPick={(value) => update("email", value)}
                    />
                  </Field>
                  <Field label={tr("Matricule")} optional>
                    <TextInput
                      ref={matriculeRef}
                      placeholder="e.g. UB26S001"
                      value={student.matricule}
                      onChange={(value) => update("matricule", value)}
                      validationSchema={schemas.matricule}
                      onValidationChange={ignore}
                    />
                  </Field>
                </div>

                <div className="form-layout__section gap-2">
                  <span className="form-layout__heading mb-0"><T>Admission</T></span>
                  <div className="border rounded-3 d-flex flex-column">
                    <div className="d-flex align-items-center gap-2 p-2 border-bottom bg-primary-50 rounded-top-3">
                      <div
                        className="d-grid place-items-center rounded-3 primary-background text-white flex-shrink-0"
                        style={{ height: "2.25rem", width: "2.25rem" }}
                      >
                        <GraduationCap size={16} />
                      </div>
                      <div className="d-flex flex-column overflow-hidden flex-grow-1">
                        <span className="font-size-xs text-iron-500"><T>Admitting into</T></span>
                        <span className="fw-semibold text-truncate">
                          {[specialty.specialty_name, specialty.level_name].filter(Boolean).join(" · ")}
                        </span>
                        <span className="font-size-xs text-iron-500 text-truncate">
                          {[
                            batch?.name,
                            studentsLabel((specialty.students_count ?? 0) + addedHere.length) + " in this specialty",
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        {/* The year they are enrolled and billed in: the specialty's current academic year. */}
                        <span className="font-size-xs text-iron-500 text-truncate">
                          {specialty.academic_year?.name
                            ? tr("Academic year {{name}}", { name: specialty.academic_year.name })
                            : tr("No academic year yet: it is set once one is created")}
                        </span>
                      </div>
                      <Button variant="link" className="flex-shrink-0" onClick={() => setStep(1)} disabled={isPending}>
                        <T>Change</T>
                      </Button>
                    </div>
                    <div className="d-flex flex-column gap-3 p-2">
                      <Field label={tr("Gender")}>
                        <GenderTiles items={genders} value={genderId} onChange={(id) => updateShared("gender_id", id)} disabled={isPending} />
                      </Field>
                      <Field label={tr("Intake batch")}>
                        {batches.length ? (
                          <BatchTiles items={batches} value={batchId} onChange={(id) => updateShared("batch_id", id)} disabled={isPending} />
                        ) : (
                          <Button variant="link" className="align-self-start" onClick={() => goTo("/student-batches")}>
                            <Plus size={13} strokeWidth={1.75} />
                            <T>No batches yet. Create one</T>
                          </Button>
                        )}
                      </Field>
                      {sources.length > 0 && (
                        <Field label={tr("How did they hear about the school?")} optional>
                          <ChoiceChips
                            items={sources.map((source) => ({ ...source, name: translateName(source.name), description: translateName(source.description) }))}
                            value={shared.source_id}
                            onChange={(id) => updateShared("source_id", id)}
                            disabled={isPending}
                            allowClear
                          />
                        </Field>
                      )}
                    </div>
                  </div>
                </div>

                <div className="form-layout__section gap-2">
                  <span className="form-layout__heading mb-0 d-flex align-items-center gap-1">
                    <Users size={13} strokeWidth={1.75} />
                    <T>Guardian</T>
                  </span>
                  <CustomDropdown
                    ref={guardianRef}
                    data={guardians}
                    displayKey={["name", "phone"]}
                    valueKey={["id"]}
                    direction="up"
                    dropdownWidth="100%"
                    className="h-auto"
                    onSelect={(value) => {
                      setGuardianError("");
                      update("guardian", value);
                    }}
                    onError={setGuardianError}
                    error={guardianError}
                    errorMessage={tr("Guardian required")}
                    placeholder={tr("Search guardian by name")}
                    value={student.guardian}
                  />
                  <Field label={tr("Relationship to the student")}>
                    <ChoiceChips
                      items={relationships}
                      value={student.relationship_id}
                      onChange={(id) => update("relationship_id", id)}
                      disabled={isPending}
                    />
                  </Field>
                  <Button variant="link" className="align-self-start" onClick={() => goTo("/parents")}>
                    <Plus size={13} strokeWidth={1.75} />
                    <T>New guardian</T>
                  </Button>
                </div>

                {batch && (
                  <FlowNote>Gender, batch ({batch.name}) and source stay selected for the next student.</FlowNote>
                )}
              </div>
            </div>
          </FlowStep>
        )}
      </div>

      <FlowFooter
        backLabel={step === 1 ? tr("Students") : tr(STEPS[0])}
        onBack={goBack}
        secondaryLabel={step === 2 ? tr("Save & add another") : null}
        onSecondary={() => submit(true)}
        primaryLabel={step === 1 ? tr("Next") : canFinish ? tr("Done") : addedHere.length ? tr("Save & finish") : tr("Add student")}
        onPrimary={goNext}
        canContinue={canContinue}
        canSecondary={step === 2 && Boolean(specialty) && fieldsOk && !isPending}
        isPending={isPending}
      />
    </>
  );
}

export default CreateStudent;
