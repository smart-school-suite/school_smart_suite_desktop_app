import { Building2, Check, ChevronDown, CircleCheck, GraduationCap, Plus, SearchX } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { nameSchema, numberSchema, textareaSchema } from "../../utils/validation";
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
import { InputGroup, TextInput } from "../../components/FormComponents/InputComponents";
import SearchInput from "../../components/FormComponents/InputComponents/SearchInput";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import { useDebounce } from "../../hooks/common/useDebounce";
import { useGetDepartments } from "../../hooks/department/useGetDepartments";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetLevels } from "../../hooks/level/useGetLevels";
import { useGetSchoolBranchSetting } from "../../hooks/schoolBranchSetting/useGetSchoolBranchSetting";
import { useCreateSpecialty } from "../../hooks/specialty/useCreateSpecialty";
import { useGetSpecialties } from "../../hooks/specialty/useGetSpecialties";
import T, { tr } from "../../i18n/T";
import GraduationClassToggle from "./GraduationClassToggle";

const STEPS = ["Department", "Specialties"];
const EMPTY_SPECIALTY = {
  specialty_name: "",
  level: null,
  registration_fee: "",
  school_fee: "",
  graduation_level: false,
  description: "",
};

const ignore = () => {};

// The list endpoints answer 404 when there is nothing yet: that is an empty list, not an error.
const isEmptyAnswer = (error) => error?.response?.status === 404;

const specialtiesLabel = (count) =>
  count === 1 ? tr("1 specialty") : tr("{{count}} specialties", { count });

const sameName = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

function settingValue(settings, key) {
  const setting = settings?.data?.flatMap((category) => category.setting ?? []).find((item) => item.key === key);
  return setting ? setting.value ?? setting.default_value : undefined;
}

// The fee configured for a level in the "Registration/Tuition Fees by Academic Level" settings, or null.
function levelFee(settings, key, levelId) {
  let fees = settingValue(settings, key);
  if (typeof fees === "string") {
    try {
      fees = JSON.parse(fees);
    } catch {
      return null;
    }
  }
  const fee = Array.isArray(fees) ? fees.find((item) => item?.level_id === levelId)?.fee : null;
  return fee === null || fee === undefined || fee === "" ? null : String(fee);
}

function DepartmentCard({ department, count, selected, onSelect }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(department.id)}
      className={`w-100 text-start rounded-4 p-2 d-flex align-items-center justify-content-between gap-2 ${
        selected ? "" : "semester-choice border"
      }`}
      style={{
        backgroundColor: "var(--surface-card, #fff)",
        color: "inherit",
        ...(selected && { border: "1px solid var(--primary-color-500)" }),
      }}
    >
      <div className="d-flex align-items-center gap-2 overflow-hidden">
        <div
          className="d-grid place-items-center rounded-3 primary-background-50 color-primary flex-shrink-0"
          style={{ height: "2.5rem", width: "2.5rem" }}
        >
          <Building2 size={16} />
        </div>
        <div className="d-flex flex-column overflow-hidden">
          <span className="fw-semibold text-truncate">{department.department_name}</span>
          <span className="text-iron-400 font-size-xs">
            {count ? specialtiesLabel(count) : tr("No specialties yet")}
          </span>
        </div>
      </div>
      {selected && <CircleCheck size={16} className="text-primary-500 flex-shrink-0" />}
    </button>
  );
}

function SpecialtyList({ title, specialties, icon: Icon, open, onToggle }) {
  if (!specialties.length) return null;
  return (
    <div className="d-flex flex-column gap-1 rounded-3 border p-2 font-size-xs" style={{ backgroundColor: "var(--surface-card, #fff)" }}>
      <button
        type="button"
        className="d-flex align-items-center justify-content-between gap-2 border-0 transparent-bg p-0 text-iron-600"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="d-flex align-items-center gap-1">
          <Icon size={13} strokeWidth={1.75} className="text-fern-600" />
          {title} <span className="fw-semibold text-iron-700">{specialtiesLabel(specialties.length)}</span>
        </span>
        <ChevronDown size={14} className={open ? "rotate-180" : ""} />
      </button>
      {open && (
        <ul className="m-0 ps-4 text-iron-500 d-flex flex-column gap-1">
          {specialties.map((item) => (
            <li key={item.id ?? `${item.specialty_name}-${item.level_id}`}>
              <span className="fw-medium text-iron-700">{item.specialty_name}</span> · {item.level_name ?? "-"}
              {item.graduation_level && <> · <T>Graduation class</T></>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Creates specialties department by department: pick the department, then add as many
 * specialties to it as needed ("Save & add another"), the way courses are created.
 */
function CreateSpecialty({ handleClose }) {
  const navigate = useNavigate();
  const currency = useSelector((state) => state.auth.user?.schoolDetails?.school?.country?.currency ?? "");
  const nameRef = useRef();
  const levelRef = useRef();
  const registrationFeeRef = useRef();
  const schoolFeeRef = useRef();
  const descriptionRef = useRef();

  const departmentsQuery = useGetDepartments();
  const specialtiesQuery = useGetSpecialties();
  const { data: levelsData, isLoading: levelsLoading } = useGetLevels();
  const { data: settings } = useGetSchoolBranchSetting();
  const { mutate: createSpecialty, isPending } = useCreateSpecialty(null);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Couldn't create the specialty"));

  const [step, setStep] = useState(1);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 200);
  const [departmentId, setDepartmentId] = useState(null);
  const [specialty, setSpecialty] = useState(EMPTY_SPECIALTY);
  const [levelError, setLevelError] = useState("");
  // The editor validates its plain text itself and reports it here.
  const [descriptionOk, setDescriptionOk] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [added, setAdded] = useState([]);
  const [openList, setOpenList] = useState(null);

  const departments = useMemo(() => departmentsQuery.data?.data ?? [], [departmentsQuery.data]);
  const allSpecialties = useMemo(() => specialtiesQuery.data?.data ?? [], [specialtiesQuery.data]);
  const levels = levelsData?.data ?? [];
  const countByDepartment = useMemo(
    () => allSpecialties.reduce((counts, item) => ({ ...counts, [item.department_id]: (counts[item.department_id] ?? 0) + 1 }), {}),
    [allSpecialties],
  );
  const visibleDepartments = useMemo(
    () => departments.filter((item) => matchesQuery([item.department_name], debouncedQuery)),
    [departments, debouncedQuery],
  );

  const department = departments.find((item) => item.id === departmentId) ?? null;
  const addedHere = added.filter((item) => item.department_id === departmentId);
  const earlier = allSpecialties.filter(
    (item) =>
      item.department_id === departmentId &&
      !addedHere.some((mine) => sameName(mine.specialty_name, item.specialty_name) && mine.level_id === item.level_id),
  );

  const autoCreatesLevels = [true, "true", 1, "1"].includes(settingValue(settings, "specialties.auto_generate_levels"));

  const schemas = useMemo(
    () => ({
      name: nameSchema({
        min: 3,
        max: 150,
        required: true,
        messages: {
          required: tr("Specialty Name Required"),
          min: tr("Specialty Name Must Be Atleast 3 Characters"),
          max: tr("Specialty Name Must Not Exceed 150 Characters"),
        },
      }),
      registrationFee: numberSchema({
        min: 1,
        max: 500000,
        required: true,
        messages: {
          max: tr("Registration Fees Must Not Exceed 500000 {{currency}}", { currency }),
          min: tr("Registration Fees Must Be Atleast 1 {{currency}}", { currency }),
          required: tr("Registration Fees Required"),
        },
      }),
      schoolFee: numberSchema({
        min: 1,
        max: 1000000,
        required: true,
        integerOnly: false,
        messages: {
          max: tr("School Fee Must Not Exceeed 1000000  {{currency}}", { currency }),
          min: tr("School Fee Must Be Atleast 1 {{currency}}", { currency }),
          required: tr("School Fee Required"),
        },
      }),
      description: textareaSchema({
        min: 10,
        max: 1000,
        required: true,
        messages: {
          min: tr("Description Must Be Atleast 10 Characters"),
          max: tr("Description Must Not Exceed 1000 Characters"),
          required: tr("Description Is Required"),
        },
      }),
    }),
    [currency],
  );

  const duplicate =
    Boolean(specialty.level && specialty.specialty_name.trim()) &&
    [...earlier, ...addedHere].some(
      (item) => sameName(item.specialty_name, specialty.specialty_name) && item.level_id === specialty.level.id,
    );

  const fieldsOk =
    schemas.name.isValidSync(specialty.specialty_name) &&
    Boolean(specialty.level) &&
    schemas.registrationFee.isValidSync(specialty.registration_fee === "" ? undefined : specialty.registration_fee) &&
    schemas.schoolFee.isValidSync(specialty.school_fee === "" ? undefined : specialty.school_fee) &&
    descriptionOk &&
    !duplicate;

  const formEmpty = !specialty.specialty_name && !specialty.description;
  const canFinish = step === 2 && addedHere.length > 0 && formEmpty;
  const canContinue = step === 1 ? Boolean(department) : canFinish || (Boolean(department) && fieldsOk && !isPending);

  const update = (field, value) => {
    clearFormError();
    setSpecialty((current) => ({ ...current, [field]: value }));
  };

  // Picking a level fills in its configured fees, only where the fee is still empty.
  const chooseLevel = (picked) => {
    clearFormError();
    const level = picked?.id ? levels.find((item) => item.id === picked.id) ?? picked : null;
    setSpecialty((current) => {
      const next = { ...current, level };
      if (level?.id) {
        [
          ["registration_fee", "level.registration_fees"],
          ["school_fee", "level.tuition_fees"],
        ].forEach(([field, key]) => {
          const fee = levelFee(settings, key, level.id);
          if (fee !== null && current[field] === "") next[field] = fee;
        });
      }
      return next;
    });
  };

  const chooseDepartment = (id) => {
    clearFormError();
    setDepartmentId(id);
  };

  const goTo = (path) => {
    handleClose?.();
    navigate(path);
  };

  const submit = async (addAnother) => {
    const checks = await Promise.all([
      nameRef.current?.triggerValidation(),
      levelRef.current?.triggerValidation(),
      registrationFeeRef.current?.triggerValidation(),
      schoolFeeRef.current?.triggerValidation(),
      descriptionRef.current?.triggerValidation(),
    ]);
    if (!department || checks.some((ok) => ok === false) || !fieldsOk) {
      setClientError(
        tr("Almost there"),
        duplicate ? tr("This department already has that specialty at this level.") : tr("Check the highlighted fields."),
      );
      return;
    }
    clearFormError();
    const payload = {
      specialty_name: specialty.specialty_name.trim(),
      registration_fee: specialty.registration_fee,
      school_fee: specialty.school_fee,
      department_id: department.id,
      level_id: specialty.level.id,
      description: specialty.description,
      graduation_level: specialty.graduation_level,
    };
    createSpecialty(payload, {
      onError: handleServerError,
      onSuccess: (response) => {
        if (!addAnother) {
          handleClose?.();
          return;
        }
        setAdded((list) => [
          ...list,
          {
            id: response?.data?.id,
            department_id: department.id,
            specialty_name: payload.specialty_name,
            level_id: specialty.level.id,
            level_name: specialty.level.name,
            graduation_level: payload.graduation_level,
          },
        ]);
        // The next specialty usually shares the level and fees: keep them, clear the rest.
        setSpecialty((current) => ({ ...EMPTY_SPECIALTY, level: current.level, registration_fee: current.registration_fee, school_fee: current.school_fee }));
        setDescriptionOk(false);
        setFormKey((key) => key + 1);
        setOpenList("added");
      },
    });
  };

  const goBack = () => {
    clearFormError();
    if (step === 1) handleClose?.();
    else setStep(1);
  };

  const goNext = () => {
    if (!canContinue) return;
    clearFormError();
    if (step === 1) setStep(2);
    else if (canFinish) handleClose?.();
    else submit(false);
  };

  if (departmentsQuery.isLoading || specialtiesQuery.isLoading) return <FlowSkeleton />;
  const loadError = [departmentsQuery, specialtiesQuery].find((item) => item.error && !isEmptyAnswer(item.error));
  if (loadError) {
    return (
      <div className="p-2">
        <QueryErrorState error={loadError.error} fallbackTitle={tr("Couldn't load departments")} onRetry={loadError.refetch} />
      </div>
    );
  }

  return (
    <>
      <div className="drawer-content scrollbar-xs ps-2 pe-1 pt-3 pb-2 d-flex flex-column gap-4 font-size-sm">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} />

        {step === 1 && (
          <FlowStep number={1} total={STEPS.length} title={tr("Department")}>
            {departments.length ? (
              <div className="d-flex flex-column gap-2">
                <SearchInput placeholder={tr("Search departments...")} value={query} onChange={setQuery} />
                {visibleDepartments.length ? (
                  visibleDepartments.map((item) => (
                    <DepartmentCard
                      key={item.id}
                      department={item}
                      count={countByDepartment[item.id] ?? 0}
                      selected={item.id === departmentId}
                      onSelect={chooseDepartment}
                    />
                  ))
                ) : (
                  <EmptyState
                    mascot="notFound"
                    title={tr("No matching departments")}
                    description={tr("Nothing matches \"{{debouncedQuery}}\".", { debouncedQuery })}
                    height="30dvh"
                    mascotHeight="6rem"
                    actions={<Button variant="secondary" icon={SearchX} onClick={() => setQuery("")}><T>Clear search</T></Button>}
                  />
                )}
                <Button variant="link" className="align-self-start" onClick={() => goTo("/departments")}>
                  <Plus size={13} strokeWidth={1.75} />
                  <T>Can't find it? Create a department</T>
                </Button>
              </div>
            ) : (
              <EmptyState
                mascot="empty"
                title={tr("No departments yet")}
                description={tr("Specialties belong to a department.")}
                height="40dvh"
                mascotHeight="7rem"
                actions={<Button icon={Plus} onClick={() => goTo("/departments")}><T>Create a department</T></Button>}
              />
            )}
          </FlowStep>
        )}

        {step === 2 && department && (
          <FlowStep number={2} total={STEPS.length} title={tr("Specialties")} context={department.department_name}>
            <div className="d-flex flex-column gap-3">
              <SpecialtyList
                title={tr("Added now")}
                icon={Check}
                specialties={addedHere}
                open={openList === "added"}
                onToggle={() => setOpenList(openList === "added" ? null : "added")}
              />
              <SpecialtyList
                title={tr("Already here")}
                icon={GraduationCap}
                specialties={earlier}
                open={openList === "existing"}
                onToggle={() => setOpenList(openList === "existing" ? null : "existing")}
              />

              <div key={formKey} className="d-flex flex-column gap-3">
                <div>
                  <label className="font-size-sm"><T>Specialty Name</T></label>
                  <TextInput
                    ref={nameRef}
                    placeholder="e.g. Software Engineering"
                    value={specialty.specialty_name}
                    onChange={(value) => update("specialty_name", value)}
                    validationSchema={schemas.name}
                    onValidationChange={ignore}
                  />
                </div>
                <div>
                  <label className="font-size-sm"><T>Level</T></label>
                  <CustomDropdown
                    ref={levelRef}
                    data={levels}
                    displayKey={["name", "level"]}
                    valueKey={["id"]}
                    filter_array_keys={["id", "name", "level"]}
                    renameMapping={{ id: "id", name: "name", level: "level" }}
                    isLoading={levelsLoading}
                    onSelect={chooseLevel}
                    placeholder={tr("Select Level")}
                    error={levelError}
                    onError={setLevelError}
                    errorMessage={tr("Level Required")}
                    value={specialty.level}
                  />
                  {duplicate && <FlowNote><T>This department already has that specialty at this level.</T></FlowNote>}
                </div>
                <div className="d-flex gap-2">
                  <div className="w-50">
                    <label className="font-size-sm"><T>Registration Fees</T></label>
                    <InputGroup
                      ref={registrationFeeRef}
                      placeholder="e.g. 80,000"
                      step="0.01"
                      value={specialty.registration_fee}
                      onChange={(value) => update("registration_fee", value)}
                      onValidationChange={ignore}
                      validationSchema={schemas.registrationFee}
                      InputGroupText={currency}
                    />
                  </div>
                  <div className="w-50">
                    <label className="font-size-sm"><T>School Fees</T></label>
                    <InputGroup
                      ref={schoolFeeRef}
                      placeholder="e.g. 150,000"
                      step="0.01"
                      type="number"
                      value={specialty.school_fee}
                      onChange={(value) => update("school_fee", value)}
                      onValidationChange={ignore}
                      validationSchema={schemas.schoolFee}
                      InputGroupText={currency}
                    />
                  </div>
                </div>
                <GraduationClassToggle
                  checked={specialty.graduation_level}
                  onChange={(checked) => update("graduation_level", checked)}
                  note={
                    specialty.graduation_level && autoCreatesLevels
                      ? tr("Only this level is the graduation class. The specialty is also created at your other levels as a regular class.")
                      : null
                  }
                />
                <div>
                  <label className="font-size-sm"><T>Specialty Description</T></label>
                  <RichTextEditor
                    ref={descriptionRef}
                    value={specialty.description}
                    onChange={(value) => update("description", value)}
                    validationSchema={schemas.description}
                    onValidationChange={setDescriptionOk}
                    placeholder={
                      specialty.specialty_name.trim()
                        ? tr(" Write A short Description Of {{specialty_name}}", { specialty_name: specialty.specialty_name.trim() })
                        : tr("Write A short Description Of Specialty")
                    }
                  />
                </div>
              </div>
            </div>
          </FlowStep>
        )}
      </div>

      <FlowFooter
        backLabel={step === 1 ? tr("Cancel") : tr("Department")}
        onBack={goBack}
        secondaryLabel={step === 2 ? tr("Save & add another") : null}
        onSecondary={() => submit(true)}
        primaryLabel={step === 1 ? tr("Next") : canFinish ? tr("Done") : addedHere.length ? tr("Save & finish") : tr("Create specialty")}
        onPrimary={goNext}
        canContinue={canContinue}
        canSecondary={step === 2 && Boolean(department) && fieldsOk && !isPending}
        isPending={isPending}
      />
    </>
  );
}

export default CreateSpecialty;
