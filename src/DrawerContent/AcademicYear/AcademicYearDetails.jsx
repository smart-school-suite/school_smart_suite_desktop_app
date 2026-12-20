import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetSchoolAcademicYearDetails } from "../../hooks/academicYear/useGetSchoolAcademicYearDetails";
import { formatDate } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function AcademicYearDetails({ handleClose, drawerData }) {
  const { id: academicYearId } = drawerData;
  const {
    data: academicYear,
    isLoading,
    error,
  } = useGetSchoolAcademicYearDetails(academicYearId);
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isLoading ? (
          <div className="d-flex flex-column gap-2 px-2 w-100">
            <div className="d-flex flex-column gap-4 w-100">
              {[...Array(8)].map((_, index) => (
                <div className="d-flex gap-1 flex-column" key={index}>
                  <RectangleSkeleton height="1dvh" width="15%" />
                  <RectangleSkeleton height="1dvh" width="100%" />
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
            <div className="drawer-content ps-2 font-size-sm">
              <div className="d-flex flex-column gap-2">
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Academic Year</T></span>
                    <span className="fw-medium">
                      {academicYear?.data?.system_academic_year?.name}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500">
                      <T>Academic Year Start Date</T>
                    </span>
                    <span className="fw-medium">
                      {academicYear?.data?.start_date}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500">
                      <T>Academic Year End Date</T>
                    </span>
                    <span className="fw-medium">
                      {academicYear?.data?.end_date}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Specialty</T></span>
                    <span className="fw-medium">
                      {academicYear?.data?.specialty?.specialty_name}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Level Name</T></span>
                    <span className="fw-medium">
                      {academicYear?.data?.specialty?.level?.name}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Level Number</T></span>
                    <span className="fw-medium">
                      {academicYear?.data?.specialty?.level?.level}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500">created at</span>
                    <span className="fw-medium">
                      {formatDate(academicYear?.data?.created_at)}
                    </span>
                  </div>
                </div>
                <hr />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500">updated at</span>
                    <span className="fw-medium">
                      {formatDate(academicYear?.data?.updated_at)}
                    </span>
                  </div>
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
export default AcademicYearDetails;
