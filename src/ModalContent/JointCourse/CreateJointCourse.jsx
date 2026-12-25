import { useRef, useState } from "react";
import { Icon } from "@iconify/react";
import CustomDropdown from "../../components/Dropdowns/Dropdowns";
import { useCreateCourse } from "../../hooks/course/useCreateCourse";
import { useGetSemester } from "../../hooks/semester/useGetSemesters";
import { useGetSpecialties } from "../../hooks/specialty/useGetSpecialties";
import { useCreateJointCourse } from "../../hooks/jointCourse/useCreateJointCourse";
import {
  NumberInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import {
  courseCodeSchema,
  nameSchema,
  numberSchema,
  textareaSchema,
} from "../../utils/validation";
import { allFieldsValid } from "../../utils/functions";
import { MultiSelectDropdown } from "../../components/Dropdowns/Dropdowns";
import { useGetCourseTypes } from "../../hooks/course/useGetCourseTypes";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateJointCourse({ handleClose }) {
  const courseCodeRef = useRef();
  const courseTitleRef = useRef();
  const courseCreditRef = useRef();
  const specialtyRef = useRef();
  const semesterRef = useRef();
  const descriptionRef = useRef();
  const typeRef = useRef();
  const { data: courseTypes, isLoading: isCourseTypeLoading } =
    useGetCourseTypes();
  const [formData, setFormData] = useState({
    course_code: "",
    course_title: "",
    credit: "",
    specialties: [],
    semester_id: "",
    description: "",
    type: [],
  });
  const [isFieldValid, setFieldValid] = useState({
    course_code: null,
    course_title: null,
    credit: null,
    description: null,
  });
  const [errors, setErrors] = useState({
    specialties: null,
    semester_id: "",
    type: null,
  });
  const { mutate: createCourseMutation, isPending } =
    useCreateJointCourse(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Joint Course"));
  const { data: specialty, isFetching: isSpecailtyLoading } =
    useGetSpecialties();
  const { data: semesters, isLoading: isSemesterLoading } = useGetSemester();

  const handlePrevalidation = async () => {
    const courseCode = await courseCodeRef.current.triggerValidation();
    const courseTitle = await courseTitleRef.current.triggerValidation();
    const courseCredit = await courseCreditRef.current.triggerValidation();
    const specialty = await specialtyRef.current.triggerValidation();
    const semester = await semesterRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    const type = await typeRef.current.triggerValidation();
    return {
      courseCode,
      courseTitle,
      courseCredit,
      specialty,
      semester,
      description,
      type,
    };
  };
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isFieldValid)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    clearFormError();
    createCourseMutation({
      ...formData,
      semester_id: formData.semester_id.id,
      typeIds: formData.type.map((items) => ({
        type_id: items.id,
      })),
      specialtyIds: formData.specialties.map((specialty) => specialty.id)
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
          <span className="m-0"><T>Create Joint Course</T></span>
          <span
            className="m-0"
            onClick={() => {
              handleClose();
            }}
          >
            <Icon icon="charm:cross" width="22" height="22" />
          </span>
        </div>
        <div>
          <div>
            <label htmlFor="courseTitle" className="font-size-sm">
              <T>Course Title</T>
            </label>
            <TextInput
              placeholder={"e.g Engineering Mathematics"}
              onChange={(value) =>
                handleStateChange("course_title", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("course_title", value, setFieldValid)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  required: tr("Course Title Required"),
                  min: tr("Course Title Must Be Atleast 3 Characters Long"),
                  max: tr("Course Title Must Not Exceed 150 Characters"),
                },
              })}
              ref={courseTitleRef}
              value={formData.course_title}
            />
          </div>
          <div className="d-flex flex-row align-items-center gap-2 w-100">
            <div className="w-50">
              <label htmlFor="courseCode" className="font-size-sm">
                <T>Course Code</T>
              </label>
              <TextInput
                placeholder={"e.g SWE005"}
                onChange={(value) =>
                  handleStateChange("course_code", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("course_code", value, setFieldValid)
                }
                validationSchema={courseCodeSchema({
                  min: 3,
                  max: 10,
                  required: true,
                  messages: {
                    required: tr("Course Code Required"),
                    min: tr("Course Code Must Be Atleast 3 Characters Long"),
                    max: tr("Course Code Must Not Exceed 10 Characters"),
                  },
                })}
                ref={courseCodeRef}
                value={formData.course_code}
              />
            </div>
            <div className="w-50">
              <label htmlFor="courseCredit" className="font-size-sm">
                <T>Course Credit</T>
              </label>
              <NumberInput
                placeholder={"e.g 2 Credit"}
                onChange={(value) =>
                  handleStateChange("credit", value, setFormData)
                }
                onValidationChange={(value) =>
                  handleStateChange("credit", value, setFieldValid)
                }
                validationSchema={numberSchema({
                  min: 1,
                  max: 100,
                  required: true,
                  integerOnly: true,
                  messages: {
                    required: tr("Course Credit Required"),
                    min: tr("Course Credit Must Be Atleast 1"),
                    max: tr("Course Credit Must Not Exceed 100"),
                  },
                })}
                ref={courseCreditRef}
                value={formData.credit}
              />
            </div>
          </div>
          <div>
            <label htmlFor="hallType" className="font-size-sm">
              <T>Course Type</T>
            </label>
            <MultiSelectDropdown
              data={courseTypes?.data || []}
              value={formData.type}
              displayKey={["name", "description"]}
              valueKey={["id"]}
              direction="up"
              isLoading={isCourseTypeLoading}
              placeholder={tr("Select Course Type")}
              errorMessage={tr("Course Type Required")}
              onSelect={(value) =>
                handleStateChange("type", value, setFormData)
              }
              onError={(error) => handleStateChange("type", error, setErrors)}
              error={errors.type}
              optional={false}
              ref={typeRef}
            />
          </div>
          <div>
            <label htmlFor="semester" className="font-size-sm">
              <T>Semester</T>
            </label>
            <CustomDropdown
              data={semesters?.data || []}
              displayKey={["name"]}
              valueKey={["id"]}
              direction="up"
              onSelect={(value) =>
                handleStateChange("semester_id", value, setFormData)
              }
              isLoading={isSemesterLoading}
              error={errors.semester_id}
              errorMessage={tr("Semester Required")}
              onError={(msg) =>
                handleStateChange("semester_id", msg, setErrors)
              }
              placeholder={tr("Select Semester")}
              optional={false}
              ref={semesterRef}
              value={formData.semester_id}
            />
          </div>
          <div>
            <label htmlFor="specialty" className="font-size-sm">
              <T>Specialty</T>
            </label>
            <MultiSelectDropdown
              data={specialty?.data || []}
              value={formData.specialties}
              displayKey={["specialty_name", "level_name"]}
              valueKey={["id"]}
              direction="up"
              isLoading={isSpecailtyLoading}
              placeholder={tr("Select Specialties")}
              errorMessage={tr("Specialty Required")}
              onSelect={(value) =>
                handleStateChange("specialties", value, setFormData)
              }
              onError={(error) => handleStateChange("specialties", error, setErrors)}
              error={errors.specialties}
              optional={false}
              ref={specialtyRef}
            />
          </div>
          <div>
            <label htmlFor="courseDescription" className="font-size-sm">
              <T>Course Description</T>
            </label>
            <RichTextEditor
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 1000,
                messages: {
                  required: tr("Course Description Required"),
                  min: tr("Course Description Must Be Atleast 10 Characters Long"),
                  max: tr("Course Description Must Not Exceed 1000 Characters"),
                },
              })}
              onValidationChange={(value) =>
                handleStateChange("description", value, setFieldValid)
              }
              placeholder={
                formData.course_title
                  ? tr("Enter A Short Description For {{course_title}}", { course_title: formData.course_title })
                  : tr("Enter A Short Description Of The Course")
              }
              ref={descriptionRef}
              value={formData.description}
            />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="mt-4">
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button
              block
              onClick={() => {
                handleSubmit();
              }}
              loading={isPending}
            >
              <T>Create Course</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateJointCourse;
