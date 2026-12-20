import { Dot } from "lucide-react";
import { Fragment } from "react";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import TextDisplay from "../../components/TextComponents/TextDisplay";
import { NotFoundError } from "../../components/errors/Error";
import { useGetJointCourseDetails } from "../../hooks/jointCourse/useGetJointCourseDetail";
import { formatDate } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function JointCourseDetails({ handleClose, drawerData }) {
  const { id: courseId } = drawerData;
  const {
    data: courseDetails,
    isLoading,
    error,
  } = useGetJointCourseDetails(courseId);
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isLoading ? (
          <div className="d-flex flex-column gap-2 px-2">
            <div className="d-flex flex-column gap-4">
              {[...Array(8)].map((_, index) => (
                <div className="d-flex gap-2 flex-column" key={index}>
                  <RectangleSkeleton height="1dvh" width="15%" />
                  <RectangleSkeleton height="1dvh" width="100%" />
                  <HorizontalDashedLine
                    dashed={false}
                    color="var(--bs-border-color)"
                    thickness={0.2}
                  />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          ></NotFoundError>
        ) : (
          <>
            <div className="drawer-content ps-2">
              <div>
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex flex-column gap-2">
                    <span className="text-muted fw-normal"><T>Overview</T></span>
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex flex-column">
                        <span className="text-iron-500"><T>Course Title</T></span>
                        <span className="fw-medium">
                          {courseDetails?.data?.course_title}
                        </span>
                      </div>
                    </div>
                    <HorizontalDashedLine
                      dashed={false}
                      color="var(--bs-border-color)"
                      thickness={0.2}
                    />
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex flex-column">
                        <span className="text-iron-500"><T>Course Credit</T></span>
                        <span className="fw-medium">
                          {courseDetails?.data?.credit} Credit
                        </span>
                      </div>
                    </div>
                    <HorizontalDashedLine
                      dashed={false}
                      color="var(--bs-border-color)"
                      thickness={0.2}
                    />
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex flex-column">
                        <span className="text-iron-500"><T>Course Code</T></span>
                        <span className="fw-medium">
                          {courseDetails?.data?.course_code}
                        </span>
                      </div>
                    </div>
                    <HorizontalDashedLine
                      dashed={false}
                      color="var(--bs-border-color)"
                      thickness={0.2}
                    />
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex flex-column">
                        <span className="text-iron-500"><T>Semester</T></span>
                        <span className="fw-medium text-capitalize">
                          {courseDetails?.data?.semester?.name}
                        </span>
                      </div>
                    </div>
                    <HorizontalDashedLine
                      dashed={false}
                      color="var(--bs-border-color)"
                      thickness={0.2}
                    />
                    <div className="d-flex flex-column gap-1">
                      <span className="text-iron-500"><T>Course Type</T></span>
                      <div className="d-flex flex-row align-items-center flex-wrap gap-2">
                        {courseDetails?.data?.types?.map((items) => (
                          <Fragment key={items.id}>
                            <span
                              className="pill-hall-state"
                              style={{
                                background: `${items.background_color}`,
                                color: `${items.text_color}`,
                              }}
                            >
                              {items.name}
                            </span>
                          </Fragment>
                        ))}
                      </div>
                    </div>
                    <HorizontalDashedLine
                      dashed={false}
                      color="var(--bs-border-color)"
                      thickness={0.2}
                    />
                    <div className="d-flex align-items-center justify-content-between">
                      <div className="d-flex flex-column">
                        <span className="text-iron-500"><T>Description</T></span>
                        <TextDisplay
                          content={courseDetails?.data?.description}
                          maxLength={200}
                          textStyle={"my-0 font-size-sm fw-medium"}
                        />
                      </div>
                    </div>
                  </div>
                  <span className="text-muted fw-normal">
                    Specialties (
                    {courseDetails?.data?.course_specialties?.length})
                  </span>
                  <div className="d-flex flex-column gap-2">
                    {courseDetails?.data?.course_specialties?.map(
                      (cSpecialty, index) => (
                        <Fragment key={cSpecialty.id}>
                           <div className="d-flex flex-column">
                             <span>{cSpecialty?.specialty?.department?.department_name}</span>
                            <div className="d-flex flex-row align-items-center gap-2 fw-medium">
                            <span>{cSpecialty?.specialty?.specialty_name}</span>
                            <Dot size={12} />
                            <span>
                              {cSpecialty?.specialty?.level?.name},{" "}
                              {cSpecialty?.specialty?.level?.level}{" "}
                            </span>
                          </div>
                           </div>
                          <HorizontalDashedLine
                            dashed={false}
                            color="var(--bs-border-color)"
                            thickness={0.2}
                          />
                        </Fragment>
                      ),
                    )}
                  </div>
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Created At</T></span>
                    <span className="fw-medium">
                      {formatDate(courseDetails?.data?.created_at) || "N/A"}
                    </span>
                  </div>
                  <HorizontalDashedLine
                    dashed={false}
                    color="var(--bs-border-color)"
                    thickness={0.2}
                  />
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Updated At</T></span>
                    <span className="fw-medium">
                      {formatDate(courseDetails?.data?.updated_at) || "N/A"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine
                  dashed={false}
                  color="var(--bs-border-color)"
                  thickness={0.2}
                />
                <div className="d-flex flex-row align-items-center justify-content-between py-3 px-2">
                  <Button variant="ghost" onClick={() => handleClose()}>
                    <T>Cancel</T>
                  </Button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
export default JointCourseDetails;
