import {
  createDynamicRefCallback,
  isValidationSuccessful,
  removeDynamicRefs,
  validateDynamicSection,
  validateRefs,
} from "@/utils/form";
import { ArrowLeft, ArrowRight, Plus, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";
import Button from "../../components/Buttons/Button";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  AcademicYearInput,
  PhoneNumberInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import TeacherPerson from "../../components/Teacher/TeacherPerson";
import TeachingLevelPicker from "../../components/Teacher/TeachingLevelPicker";
import WizardStepBar from "../../components/Wizard/WizardStepBar";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetActiveGender } from "../../hooks/gender/useGetActiveGender";
import { useGetQualifications } from "../../hooks/qualification/useGetQualification";
import { useCreateTeacher } from "../../hooks/teacher/useCreateTeacher";
import { useLookupTeacher } from "../../hooks/teacher/useLookupTeacher";
import T, { tr } from "../../i18n/T";
import {
  academicYearSchema,
  addressSchema,
  emailValidationSchema,
  nameSchema,
  phoneValidationSchema,
  titleSchema,
} from "../../utils/validation";

const STEPS = [
  { step: "details", get label() { return tr("Personal details"); } },
  { step: "teaching", get label() { return tr("Levels and qualifications"); } },
];

const newQualification = () => ({
  id: uuidv4(),
  qualification_id: "",
  field_of_study: "",
  year: "",
  institution: "",
});

const fullName = (first, last) => [first, last].map((part) => part.trim()).filter(Boolean).join(" ");

function Field({ label, wide = false, children }) {
  return (
    <div className={wide ? "col-12" : "col-6"}>
      <span className="font-size-sm fw-semibold">{label}</span>
      {children}
    </div>
  );
}

/**
 * Registers a new teacher in two steps: who they are, then what they teach.
 * Leaving the first step checks whether they already have an account, so that
 * one is offered (`onUseExisting`) instead of a form that would be refused.
 */
function CreateTeacher({ handleClose, onBack, contact, onUseExisting }) {
  const { data: genderData, isLoading: isGenderLoading, error: genderError } = useGetActiveGender();
  const {
    data: qualificationData,
    isLoading: isQualificationLoading,
    error: qualificationError,
  } = useGetQualifications();

  const [stepIndex, setStepIndex] = useState(0);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    name: "",
    email: contact?.email ?? "",
    phone: contact?.phone ?? "",
    address: "",
    gender_id: "",
  });
  const [levelIds, setLevelIds] = useState([]);
  const [qualifications, setQualifications] = useState(() => [newQualification()]);
  const [genderFieldError, setGenderFieldError] = useState("");
  const [qualificationErrors, setQualificationErrors] = useState({});
  const [showMissing, setShowMissing] = useState(false);
  const [match, setMatch] = useState(null);

  const detailRefs = useRef({});
  const qualificationRefs = useRef({});
  const contentRef = useRef(null);
  // The full name follows the first and last name until it is typed by hand.
  const nameTyped = useRef(false);

  const { mutate: lookup, isPending: isChecking } = useLookupTeacher();
  const { mutate: createTeacher, isPending: isCreating } = useCreateTeacher(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } = useFormError(
    tr("Failed To Create Teacher"),
  );
  const isBusy = isChecking || isCreating;

  const update = (changes) => {
    clearFormError();
    setMatch(null);
    setForm((current) => {
      const next = { ...current, ...changes };
      if (!nameTyped.current && !("name" in changes)) next.name = fullName(next.first_name, next.last_name);
      return next;
    });
  };

  // Sent here from "add an existing teacher": keep the e-mail and phone already typed.
  useEffect(() => {
    if (!contact) return;
    update(contact);
    setStepIndex(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [contact]);

  useEffect(() => {
    contentRef.current?.scrollTo({ top: 0 });
  }, [stepIndex]);

  const detailRef = (name) => (node) => {
    detailRefs.current[name] = node;
  };

  const updateQualification = (id, field, value) => {
    clearFormError();
    setQualifications((current) => current.map((item) => (item.id === id ? { ...item, [field]: value } : item)));
  };

  const removeQualification = (id) => {
    clearFormError();
    removeDynamicRefs(qualificationRefs, "qualifications", id);
    setQualifications((current) => current.filter((item) => item.id !== id));
  };

  const goToTeaching = async () => {
    clearFormError();
    setMatch(null);
    if (!isValidationSuccessful(await validateRefs(detailRefs.current))) {
      setClientError(tr("Please correct the highlighted fields."));
      return;
    }
    const name = form.name.trim();
    lookup(
      { email: form.email.trim(), phone: form.phone, name },
      {
        onError: handleServerError,
        onSuccess: ({ data }) => {
          if (data.status === "existing") {
            setMatch(data.teacher);
            contentRef.current?.scrollTo({ top: 0, behavior: "smooth" });
          } else if (data.status === "in_branch") {
            setClientError(tr("{{name}} already works in this branch.", { name: data.teacher.name }), tr("Their account uses this e-mail."));
          } else if (data.status === "unconfirmed") {
            setClientError(
              tr("This e-mail already belongs to a teacher account."),
              tr("If it is the same person, enter the phone number on their account. Otherwise use another e-mail."),
            );
          } else if (data.name_taken) {
            setClientError(
              tr("This branch already has a teacher named {{name}}.", { name }),
              tr("If this is someone else, add a middle name or an initial to the full name."),
            );
          } else {
            setStepIndex(1);
          }
        },
      },
    );
  };

  const handleCreate = async () => {
    clearFormError();
    setShowMissing(true);
    const valid = isValidationSuccessful({
      qualifications: await validateDynamicSection(qualificationRefs.current.qualifications || {}),
    });
    if (!valid || levelIds.length === 0) {
      setClientError(tr("Please correct the highlighted fields."));
      return;
    }
    createTeacher(
      {
        name: form.name.trim(),
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        email: form.email.trim(),
        phone: form.phone || null,
        address: form.address.trim() || null,
        gender_id: form.gender_id?.id || form.gender_id,
        allowed_level_ids: levelIds,
        qualifications: qualifications.map((item) => ({
          qualification_id: item.qualification_id?.id || item.qualification_id,
          field_of_study: item.field_of_study.trim(),
          institution: item.institution.trim(),
          year: item.year.trim(),
        })),
      },
      { onError: handleServerError },
    );
  };

  return (
    <>
      <WizardStepBar
        steps={STEPS}
        stepIndex={stepIndex}
        canJumpTo={(index) => index < stepIndex && !isBusy}
        navigate={setStepIndex}
        ariaLabel={tr("Steps to register a teacher")}
        layoutId="create-teacher-active-step"
      />
      <div ref={contentRef} className="drawer-content p-3">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-3" />

        {/* Both steps stay mounted: hiding one keeps its fields and their checks. */}
        <div className={stepIndex === 0 ? "" : "d-none"}>
          {match && (
            <div className="teacher-card teacher-card--selected h-auto mb-3" role="status">
              <span className="d-flex flex-column">
                <span className="fw-semibold font-size-sm"><T>They already have a teacher account</T></span>
                <span className="text-iron-500">
                  <T>Add that account to this branch, so they keep one sign-in and one timetable.</T>
                </span>
              </span>
              <TeacherPerson teacher={match}>
                <Button size="sm" className="flex-shrink-0" onClick={() => onUseExisting(match)}><T>Use this account</T></Button>
              </TeacherPerson>
            </div>
          )}
          <div className="row g-3">
            <Field label={tr("First Name")}>
              <TextInput
                placeholder={tr("Enter Teacher First Name")}
                value={form.first_name}
                onChange={(value) => update({ first_name: value })}
                validationSchema={nameSchema({
                  min: 3,
                  max: 50,
                  required: true,
                  messages: {
                    min: tr("First Name Must Be Atleast 3 Characters Long"),
                    max: tr("First Name Must Not Exceed 50 Characters"),
                    required: tr("First Name Required"),
                  },
                })}
                ref={detailRef("first_name")}
              />
            </Field>
            <Field label={tr("Last Name")}>
              <TextInput
                placeholder={tr("Enter Teacher Last Name")}
                value={form.last_name}
                onChange={(value) => update({ last_name: value })}
                validationSchema={nameSchema({
                  min: 3,
                  max: 50,
                  required: true,
                  messages: {
                    min: tr("Last Name Must Be Atleast 3 Characters Long"),
                    max: tr("Last Name Must Not Exceed 50 Characters"),
                    required: tr("Last Name Required"),
                  },
                })}
                ref={detailRef("last_name")}
              />
            </Field>
            <Field label={tr("Full Names")}>
              <TextInput
                placeholder={tr("Enter Teacher Full Names")}
                value={form.name}
                onChange={(value) => {
                  nameTyped.current = value !== "";
                  update({ name: value });
                }}
                validationSchema={nameSchema({
                  min: 3,
                  max: 50,
                  required: true,
                  messages: {
                    min: tr("Name Must Be Atleast 3 Characters Long"),
                    max: tr("Name Must Not Exceed 50 Characters"),
                    required: tr("Full Name Required"),
                  },
                })}
                ref={detailRef("name")}
              />
            </Field>
            <Field label={tr("Gender")}>
              {isGenderLoading ? (
                <RectangleSkeleton width="100%" height="2.5rem" />
              ) : (
                <CustomDropdown
                  data={genderData?.data || []}
                  displayKey={["name"]}
                  valueKey={["id"]}
                  onSelect={(value) => update({ gender_id: value })}
                  onError={setGenderFieldError}
                  error={genderFieldError}
                  errorMessage={tr("Gender Required")}
                  placeholder={tr("Select Gender")}
                  value={form.gender_id?.id || form.gender_id}
                  dropdownWidth="20rem"
                  ref={detailRef("gender")}
                />
              )}
              {genderError && (
                <span className="font-size-sm text-danger">
                  <T>Failed to load genders. Please refresh and try again.</T>
                </span>
              )}
            </Field>
            <Field label={tr("E-mail")}>
              <TextInput
                type="email"
                placeholder={"e.g example@gmail.com"}
                value={form.email}
                onChange={(value) => update({ email: value })}
                validationSchema={emailValidationSchema({ required: true })}
                ref={detailRef("email")}
              />
            </Field>
            <Field label={tr("Phone Number")}>
              <PhoneNumberInput
                value={form.phone}
                onChange={(value) => update({ phone: value })}
                validationSchema={phoneValidationSchema({
                  optional: false,
                  prefixes: ["6", "2"],
                  messages: { required: tr("Phone Number Required") },
                })}
                ref={detailRef("phone")}
              />
            </Field>
            <Field label={tr("Address")} wide>
              <TextInput
                placeholder={"e.g Yaounde Avenue Charles De Gaulle"}
                value={form.address}
                onChange={(value) => update({ address: value })}
                validationSchema={addressSchema({
                  min: 5,
                  max: 200,
                  required: true,
                  messages: {
                    min: tr("Address Must Be Atleast 5 Characters Long"),
                    max: tr("Address Must Not Exceed 200 Characters"),
                    required: tr("Address Required"),
                  },
                })}
                ref={detailRef("address")}
              />
            </Field>
          </div>
        </div>

        <div className={stepIndex === 1 ? "d-flex flex-column gap-4" : "d-none"}>
          <TeachingLevelPicker
            value={levelIds}
            onChange={(ids) => {
              clearFormError();
              setLevelIds(ids);
            }}
            invalid={showMissing}
          />
          <div className="d-flex flex-column gap-2">
            <span className="fw-semibold"><T>Qualifications</T></span>
            {qualificationError && (
              <span className="text-red-700">
                <T>An error occurred when fetching qualifications. Please try refreshing again.</T>
              </span>
            )}
            {qualifications.map((item, index) => {
              const itemRef = (field) => createDynamicRefCallback(qualificationRefs, "qualifications", item.id, field);
              return (
                <div key={item.id} className="border rounded-3 p-3">
                  <div className="d-flex flex-row align-items-center justify-content-between mb-2" style={{ minHeight: "2rem" }}>
                    <span className="text-iron-500">{tr("Qualification {{number}}", { number: index + 1 })}</span>
                    {qualifications.length > 1 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        danger
                        icon={Trash2}
                        onClick={() => removeQualification(item.id)}
                        aria-label={tr("Remove Qualification")}
                      />
                    )}
                  </div>
                  <div className="row g-3">
                    <Field label={tr("Qualification")}>
                      {isQualificationLoading ? (
                        <RectangleSkeleton width="100%" height="2.5rem" />
                      ) : (
                        <CustomDropdown
                          data={qualificationData?.data || []}
                          displayKey={["name"]}
                          valueKey={["id"]}
                          onSelect={(value) => updateQualification(item.id, "qualification_id", value)}
                          onError={(message) => setQualificationErrors((current) => ({ ...current, [item.id]: message }))}
                          error={qualificationErrors[item.id]}
                          errorMessage={tr("Qualification Required")}
                          placeholder={tr("Select Qualification")}
                          value={item.qualification_id?.id || item.qualification_id}
                          dropdownWidth="20rem"
                          ref={itemRef("qualification_id")}
                        />
                      )}
                    </Field>
                    <Field label={tr("Field of Study")}>
                      <TextInput
                        placeholder={tr("Enter Field of Study")}
                        value={item.field_of_study}
                        onChange={(value) => updateQualification(item.id, "field_of_study", value)}
                        validationSchema={titleSchema({
                          min: 3,
                          max: 200,
                          required: true,
                          messages: {
                            min: tr("Field of Study Must Be Atleast 3 Characters Long"),
                            max: tr("Field of Study Must Not Exceed 200 Characters"),
                            required: tr("Field of Study Required"),
                          },
                        })}
                        ref={itemRef("field_of_study")}
                      />
                    </Field>
                    <Field label={tr("Institution")}>
                      <TextInput
                        placeholder={tr("Enter Institution")}
                        value={item.institution}
                        onChange={(value) => updateQualification(item.id, "institution", value)}
                        validationSchema={titleSchema({
                          min: 3,
                          max: 150,
                          required: true,
                          messages: {
                            min: tr("Institution Must Be Atleast 3 Characters Long"),
                            max: tr("Institution Must Not Exceed 150 Characters"),
                            required: tr("Institution Required"),
                          },
                        })}
                        ref={itemRef("institution")}
                      />
                    </Field>
                    <Field label={tr("Academic Year")}>
                      <AcademicYearInput
                        id={`year-${item.id}`}
                        name={`year-${item.id}`}
                        placeholder="e.g 2026-2027"
                        value={item.year}
                        onChange={(value) => updateQualification(item.id, "year", value)}
                        validationSchema={academicYearSchema({
                          required: true,
                          messages: { required: tr("Academic Year Required") },
                        })}
                        ref={itemRef("year")}
                      />
                    </Field>
                  </div>
                </div>
              );
            })}
            <Button
              variant="soft"
              icon={Plus}
              className="align-self-start"
              onClick={() => setQualifications((current) => [...current, newQualification()])}
            >
              <T>Add Qualification</T>
            </Button>
          </div>
        </div>
      </div>
      <div className="drawer-footer border-top p-2 justify-content-between">
        <Button
          variant="ghost"
          icon={ArrowLeft}
          onClick={stepIndex === 0 ? onBack : () => setStepIndex(0)}
          disabled={isBusy}
        >
          <T>Back</T>
        </Button>
        {stepIndex === 0 ? (
          <Button iconRight={ArrowRight} onClick={goToTeaching} loading={isChecking}><T>Continue</T></Button>
        ) : (
          <Button onClick={handleCreate} loading={isCreating}><T>Create Teacher</T></Button>
        )}
      </div>
    </>
  );
}

export default CreateTeacher;
