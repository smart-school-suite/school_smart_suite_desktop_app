import { useEffect, useState } from "react";
import Button from "../../components/Buttons/Button";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import CustomDropdown, {
  MultiSelectDropdown,
} from "../../components/Dropdowns/Dropdowns";
import {
  NumberInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useGetCourseDetails } from "../../hooks/course/useGetCourseDetails";
import { useGetCourseTypes } from "../../hooks/course/useGetCourseTypes";
import { useUpdateCourse } from "../../hooks/course/useUpdateCourse";
import { useFormError } from "../../hooks/form/useFormError";
import { useGetSemester } from "../../hooks/semester/useGetSemesters";
import { useGetSpecialties } from "../../hooks/specialty/useGetSpecialties";
import {
  hasNonEmptyValue,
  optionalValidateObject,
} from "../../utils/functions";
import {
  courseCodeSchema,
  numberSchema,
  textareaSchema,
  titleSchema
} from "../../utils/validation";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function UpdateCourse({ handleClose, drawerData }) {
  const { id: courseId } = drawerData;
  const {
    data: courseDetails,
    isLoading: isCourseDetailsLoading,
    error: courseDetailError,
  } = useGetCourseDetails(courseId);
  const { data: courseTypes, isLoading: isCourseTypeLoading } =
    useGetCourseTypes();
  const {
    data: specialty,
    isFetching: isSpecailtyLoading,
    error: specialtyError,
  } = useGetSpecialties();
  const {
    data: semesters,
    isLoading: isSemesterLoading,
    error: semesterError,
  } = useGetSemester();
  const [formData, setFormData] = useState({
    course_code: "",
    course_title: "",
    credit: "",
    specialty_id: "",
    semester_id: "",
    description: "",
    type: [],
  });
  const [isValid, setIsValid] = useState({
    course_code: "",
    course_title: "",
    credit: "",
    description: "",
  });
  const [errors, setErrors] = useState({
    specialty_id: "",
    semester_id: "",
    type: "",
  });
  const { mutate: updateCourse, isPending } = useUpdateCourse(
    handleClose,
    courseId,
  );
  const {
    formError,
    errorBannerRef,
    setClientError,
    handleServerError,
    clearFormError,
  } = useFormError(tr("Failed To Update Course"));

  useEffect(() => {
    if (courseDetails?.data) {
      setFormData((prev) => ({
        ...prev,
        course_code: courseDetails.data.course_code,
        course_title: courseDetails.data.course_title,
        credit: courseDetails.data.credit,
        specialty_id: courseDetails.data.course_specialty.specialty.id,
        semester_id: courseDetails.data.semester_id,
        description: courseDetails.data.description,
        type: courseDetails.data.types.map((type) => ({
          id: type.id,
        })),
      }));
    }
  }, [setFormData, isCourseDetailsLoading]);

  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleSubmit = async () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(
        tr("Invalid Fields"),
        tr("Please Ensure All Fields Are Valid Before Submitting"),
      );
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(
        tr("Nothing To Update"),
        tr("Please Ensure Atleast One Field Is Updated Before Submitting"),
      );
      return;
    }
    clearFormError();
    updateCourse(
      {
        courseId,
        updateData: {
          ...formData,
          semester_id: formData.semester_id.id,
          specialty_id: formData.specialty_id.id,
          typeIds: formData.type.map((items) => ({
            type_id: items.id,
          })),
        },
      },
      { onError: handleServerError },
    );
  };
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isCourseDetailsLoading || isSpecailtyLoading || isSemesterLoading ? (
          <div className="d-flex flex-column w-100 gap-3 px-2">
            {[...Array(6)].map((_, index) => (
              <div className="d-flex flex-column gap-2 w-100" key={index}>
                <RectangleSkeleton width="25%" height="1dvh" />
                <RectangleSkeleton width="100%" height="5dvh" />
              </div>
            ))}
          </div>
        ) : courseDetailError || specialtyError || semesterError ? (
          <NotFoundError
            title={
              translateServer(specialtyError?.response?.data?.errors?.title) ||
              translateServer(semesterError?.response?.data?.errors?.title) ||
              translateServer(courseDetailError?.response?.data?.errors?.title)
            }
            description={
              translateServer(specialtyError?.response?.data?.errors?.description) ||
              translateServer(semesterError?.response?.data?.errors?.description) ||
              translateServer(courseDetailError?.response?.data?.errors?.description)
            }
          ></NotFoundError>
        ) : (
          <>
            <div className="drawer-content ps-2" style={{ paddingBottom:"10rem"}}>
              <FormErrorBanner
                ref={errorBannerRef}
                error={formError}
                onDismiss={clearFormError}
                className="mb-2"
              />
              <div className="d-flex flex-column gap-3">
                <div>
                  <label htmlFor="courseTitle" className="font-size-sm">
                    <T>Course Title</T>
                  </label>
                  <TextInput
                    onChange={(value) =>
                      handleStateChange("course_title", value, setFormData)
                    }
                    onValidationChange={(value) =>
                      handleStateChange("course_title", value, setIsValid)
                    }
                    validationSchema={titleSchema({
                      min: 3,
                      max: 150,
                      required: false,
                      messages: {
                        min: tr("Course Title Must Be Atleast 3 Characters Long"),
                        max: tr("Course Title Must Not Exceed 150 Characters"),
                      },
                    })}
                    value={formData.course_title}
                  />
                </div>
                <div className="d-flex flex-row align-items-center gap-2">
                  <div className="w-50">
                    <label htmlFor="courseCode" className="font-size-sm">
                      <T>Course Code</T>
                    </label>
                    <TextInput
                      onChange={(value) =>
                        handleStateChange("course_code", value, setFormData)
                      }
                      onValidationChange={(value) =>
                        handleStateChange("course_code", value, setIsValid)
                      }
                      validationSchema={courseCodeSchema({
                        required: false,
                        min: 3,
                        max: 10,
                        messages: {
                          min: tr("Course Code Must Be Atleast 3 Characters Long"),
                          max: tr("Course Code Must Not Exceed 10 Characters"),
                        },
                      })}
                      value={formData.course_code}
                    />
                  </div>
                  <div className="w-50">
                    <label htmlFor="courseCredit" className="font-size-sm">
                      <T>Course Credit</T>
                    </label>
                    <NumberInput
                      onChange={(value) =>
                        handleStateChange("credit", value, setFormData)
                      }
                      onValidationChange={(value) =>
                        handleStateChange("credit", value, setIsValid)
                      }
                      validationSchema={numberSchema({
                        min: 1,
                        max: 10,
                        required: false,
                        integerOnly: true,
                        messages: {
                          min: tr("Course Credit Must Be Atleast 1"),
                          max: tr("Course Code Must Not Exceed 10"),
                        },
                      })}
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
                    onError={(error) =>
                      handleStateChange("type", error, setErrors)
                    }
                    error={errors.type}
                    optional={false}
                  />
                </div>
                <div>
                  <label htmlFor="semester" className="font-size-sm">
                    <T>Semester</T>
                  </label>
                  <CustomDropdown
                    data={semesters.data}
                    displayKey={["name"]}
                    valueKey={["id"]}
                    filter_array_keys={["id", "name"]}
                    renameMapping={{ id: "id", name: "name" }}
                    isLoading={isSemesterLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("semester_id", value, setFormData)
                    }
                    error={errors.semester_id}
                    onError={(value) =>
                      handleStateChange("semester_id", value, setErrors)
                    }
                    placeholder={tr("Select Semester")}
                    value={formData.semester_id}
                  />
                </div>
                <div>
                  <label htmlFor="specialty" className="font-size-sm">
                    <T>Specialty</T>
                  </label>
                  <CustomDropdown
                    data={specialty.data}
                    displayKey={["specialty_name", "level_name"]}
                    valueKey={["id"]}
                    isLoading={isSpecailtyLoading}
                    direction="up"
                    onSelect={(value) =>
                      handleStateChange("specialty_id", value, setFormData)
                    }
                    error={errors.specialty_id}
                    onError={(value) =>
                      handleStateChange("specialty_id", value, setErrors)
                    }
                    placeholder={tr("Select Specailty")}
                    value={formData.specialty_id}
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
                      required: false,
                      messages: {
                        min: tr("Description Must Be Atleast 10 Characters Long"),
                        max: tr("Description Must Not Exceed 1000 Characters"),
                      },
                    })}
                    onValidationChange={(value) =>
                      handleStateChange("description", value, setIsValid)
                    }
                    value={formData.description}
                  />
                </div>
              </div>
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-row align-items-center justify-content-between p-2">
                  <Button variant="ghost" onClick={() => handleClose()}>
                    <T>Cancel</T>
                  </Button>
                  <Button onClick={() => handleSubmit()} loading={isPending}><T>Update Course</T></Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
export default UpdateCourse;
