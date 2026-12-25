import { Icon } from "@iconify/react";
import { useGetSpecialtyDetails } from "../../hooks/specialty/useGetSpecialtyDetail";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetAssignableTeachers } from "../../hooks/teacherSpecialty/useGetAssignableTeacherSpecialtyId";
import { Fragment, useState } from "react";
import { useAssignTeachers } from "../../hooks/teacherSpecialty/useAssignTeachers";
import { NotFoundError } from "../../components/errors/Error";
import { Dot, ArrowRight, TriangleAlert, Info, CircleCheck } from "lucide-react";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import Button, { CloseButton } from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function AssignTeacherSpecialty({ handleClose, rowData }) {
  const {
    data: specialty,
    isLoading: isSpecialtyLoading,
    error: specialtyError,
  } = useGetSpecialtyDetails(rowData?.specialtyId);
  const {
    data: teachers,
    isLoading: isTeachersLoading,
    error: teachersError,
  } = useGetAssignableTeachers(rowData?.specialtyId);
  const { mutate: assignTeacher, isPending: isAssigning } = useAssignTeachers();
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Assign Teacher Specialty"));
  const [selectedTeachers, setSelectedTeachers] = useState([]);
  const handleAssignTeachers = () => {
    if (selectedTeachers.length < 1) {
      setClientError(tr("Teachers Required"), tr("You must select atleast a one teacher before assigning to this specialty"));
      return;
    }
    clearFormError();
    assignTeacher({
      specialty_id: rowData?.specialtyId,
      teacher_ids: selectedTeachers.map((teacher) => teacher.id),
    }, { onError: handleServerError });
  };
  return (
    <>
      <div className="d-flex flex-column gap-2 ">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div className="d-flex flex-column">
              <span className="font-size-sm fw-semibold">
                <T>Match your columns</T>
              </span>
              <small style={{ fontSize:"0.7rem"}}><T>Select one or more teachers to join this specialty.</T></small>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mt-2 mb-0"
        />
        <div className="px-2">
          <div
            className="scroll-bar-sm over-flow-x-hidden over-flow-y-auto height-auto d-flex flex-column gap-3 pe-2"
            style={{ maxHeight: "72dvh" }}
          >
            {isSpecialtyLoading ? (
              <RectangleSkeleton />
            ) : specialtyError ? (
              <div className="card rounded-3 p-2"></div>
            ) : (
              <div className="card rounded-4 p-2 font-size-sm d-flex flex-column gap-2">
                <div className="d-flex flex-column gap-1">
                  <div className="d-flex flex-row align-items-center justify-content-between">
                    <span className="fw-semibold">
                      {specialty?.data?.specialty_name}
                    </span>
                    <div
                      style={{
                        background: "#e3f5e3",
                        color: "#5cb85c",
                        fontSize: "0.7rem",
                        width: "max-content",
                        padding: "0.1rem",
                      }}
                      className="rounded-pill px-2 d-flex flex-row align-items-center gap-1"
                    >
                      <span>{specialty?.data?.status}</span>
                    </div>
                  </div>
                  <div className="d-flex flex-row align-items-center gap-1 fw-medium">
                    <div className="d-flex flex-row align-items-center gap-2">
                      <Icon
                        icon="mynaui:graduation-cap"
                        width={16}
                        height={16}
                      />
                      <span>{specialty?.data?.level?.name}</span>
                    </div>
                    <span>
                      <Icon
                        icon="icon-park-outline:dot"
                        width={14}
                        height={14}
                      />
                    </span>
                    <div className="d-flex flex-row align-items-center gap-1">
                      <Icon
                        icon="material-symbols:grid-on-outline"
                        width={16}
                        height={16}
                      />
                      <span>
                        {specialty?.data?.department?.department_name}
                      </span>
                    </div>
                  </div>
                </div>
                <RichTextContent content={specialty?.data?.description} className="text-muted mb-3" />
                <div>
                  <hr />
                  <div className="d-flex flex-row align-items-center justify-content-around">
                    <div className="d-flex flex-column gap-1 align-center  text-center">
                      <span
                        style={{ fontSize: "0.7rem" }}
                        className="text-muted"
                      >
                        <T>Courses Assigned</T>
                      </span>
                      <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                        <span>
                          <Icon
                            icon="ion:book-outline"
                            width={18}
                            height={18}
                          />
                        </span>
                        <span className="fw-bold font-size-md">
                          {specialty?.data?.total_courses}
                        </span>
                      </div>
                    </div>
                    <div className="d-flex flex-column gap-1">
                      <span
                        style={{ fontSize: "0.7rem" }}
                        className="text-muted"
                      >
                        <T>Halls Assigned</T>
                      </span>
                      <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                        <span>
                          <Icon
                            icon="streamline-flex:city-hall"
                            width={18}
                            height={18}
                          />
                        </span>
                        <span className="fw-bold font-size-md">
                          {specialty?.data?.total_halls}
                        </span>
                      </div>
                    </div>
                    <div className="d-flex flex-column gap-1">
                      <span
                        style={{ fontSize: "0.7rem" }}
                        className="text-muted"
                      >
                        <T>Teachers Assigned</T>
                      </span>
                      <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                        <span>
                          <Icon
                            icon="solar:user-linear"
                            width={18}
                            height={18}
                          />
                        </span>
                        <span className="fw-bold font-size-md">
                          {specialty?.data?.total_teachers}
                        </span>
                      </div>
                    </div>
                    <div className="d-flex flex-column gap-1">
                      <span
                        style={{ fontSize: "0.7rem" }}
                        className="text-muted"
                      >
                        <T>Student</T>
                      </span>
                      <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                        <span>
                          <Icon
                            icon="ph:student-light"
                            width={18}
                            height={18}
                          />
                        </span>
                        <span className="fw-bold font-size-md">
                          {specialty?.data?.total_students}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div className="d-flex flex-column gap-3">
              <div className="d-flex flex-row align-items-center justify-content-end">
                <input
                  type="search"
                  className="form-control font-size-sm w-50"
                  placeholder={tr("Search Teacher")}
                />
              </div>
              {isTeachersLoading ? (
                <div className="d-flex flex-row flex-wrap gap-2">
                  {[...Array(6)].map((_, index) => (
                    <Fragment key={index}>
                      <RectangleSkeleton
                        width={"49%"}
                        height={"1rem"}
                        borderRadius={6}
                      />
                    </Fragment>
                  ))}
                </div>
              ) : teachersError ? (
                <NotFoundError
                  title={
                    translateServer(teachersError?.response?.data?.errors?.title) || tr("Error")
                  }
                  description={
                    translateServer(teachersError?.response?.data?.errors?.description) ||
                    tr("Something went wrong")
                  }
                />
              ) : (
                <div>
                  <div className="d-flex flex-row align-items-start flex-wrap gap-2">
                    {teachers?.data?.map((teacher) => (
                      <Fragment key={teacher.id}>
                        <Teacher
                          teacher={teacher}
                          selectedTeachers={selectedTeachers}
                          setSelectedTeachers={setSelectedTeachers}
                        />
                      </Fragment>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-between">
            <Button variant="ghost" onClick={() => handleClose()}>
              <span><T>Cancel</T></span>
            </Button>
            <Button
              className="mt-auto"
              onClick={() => handleAssignTeachers()}
              loading={isAssigning}
            >
              {tr("Assign Teacher {{selectedTeachersCount}}", { selectedTeachersCount: selectedTeachers.length })}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default AssignTeacherSpecialty;

function Teacher({ teacher, selectedTeachers, setSelectedTeachers }) {
  return (
    <>
      <div
        className="card font-size-sm rounded-4 p-2 d-flex flex-column pointer-cursor d-flex flex-column gap-3 shadow-sm"
        style={{ width: "49%" }}
        onClick={() =>
          setSelectedTeachers((value) => {
            const newValue = [...value];
            const existingSelection = newValue.find((t) => t.id === teacher.id);
            if (existingSelection) {
              const index = newValue.findIndex((t) => t.id === teacher.id);
              newValue.splice(index, 1);
              return newValue;
            }
            newValue.push(teacher);
            return newValue;
          })
        }
      >
        <div className="d-flex flex-row align-items-center pe-1 justify-content-between">
          <div className="d-flex flex-row align-items-center gap-1">
            <img
              src="./images/user.png"
              alt=""
              style={{
                width: "2.5rem",
                height: "2.5rem",
                objectFit: "contain",
              }}
            />
            <div className="d-flex flex-column">
              <span className="fw-medium">{teacher?.name}</span>
              <span className="text-muted">@{teacher?.username}</span>
            </div>
          </div>
          {selectedTeachers.find((t) => t.id === teacher.id) && (
            <Icon
              icon="material-symbols:check-circle-rounded"
              width={20}
              height={20}
              className="green-color"
            />
          )}
        </div>
        <div className="d-flex flex-column gap-3">
          <div className="card p-2 rounded-4 d-flex flex-column gap-2 border-none">
            <div className="d-flex flex-column gap-1">
              {teacher?.qualifications?.map((quali, index) => {
                return (
                  <Fragment key={quali.id}>
                    <div
                      style={{ fontSize: "0.7rem" }}
                      className="d-flex flex-column gap-1"
                    >
                      <div className="d-flex flex-row align-items-center gap-1">
                        <span>
                          <Icon
                            icon="streamline-plump:graduation-cap"
                            width={14}
                            height={14}
                          />
                        </span>
                        <span className="fw-semibold">{quali?.name}</span>
                      </div>
                      <div className="d-flex flex-row align-items-center gap-1 fw-normal">
                        <span><T>University of Buea</T></span>
                        <span style={{ lineHeight: 0 }}>
                          <Icon icon="icon-park-outline:dot" />
                        </span>
                        <span> 2018</span>
                      </div>
                    </div>
                    {!teacher.qualifications.length == index && <hr />}
                  </Fragment>
                );
              })}
            </div>
          </div>
          <div className="d-flex flex-row flex-wrap gap-2">
            {teacher?.levels?.map((level) => (
              <Fragment key={level?.id}>
                <div
                  style={{
                    background: "#e0f2fe",
                    color: "#38bff8",
                    fontSize: "0.7rem",
                    width: "max-content",
                    padding: "0.1rem",
                  }}
                  className="rounded-pill px-2 d-flex flex-row align-items-center gap-1"
                >
                  <span>{level?.name}</span>
                </div>
              </Fragment>
            ))}
          </div>
        </div>
        <div>
          <hr />
          <div className="d-flex flex-row align-items-center justify-content-around">
            <div className="d-flex flex-column gap-1 align-center  text-center">
              <span style={{ fontSize: "0.7rem" }} className="text-muted">
                <T>Courses Assigned</T>
              </span>
              <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                <span>
                  <Icon icon="ion:book-outline" width={18} height={18} />
                </span>
                <span className="fw-bold font-size-md">
                  {teacher?.num_assigned_courses}
                </span>
              </div>
            </div>
            <div
              style={{ height: "2.5rem", background: "#ddd", width: "0.05rem" }}
            ></div>
            <div className="d-flex flex-column gap-1">
              <span style={{ fontSize: "0.7rem" }} className="text-muted">
                <T>Specailties Assigned</T>
              </span>
              <div className="d-flex flex-row align-items-center gap-2 justify-content-center">
                <span>
                  <Icon icon="ion:book-outline" width={18} height={18} />
                </span>
                <span className="fw-bold font-size-md">
                  {teacher?.num_assigned_specialties}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
