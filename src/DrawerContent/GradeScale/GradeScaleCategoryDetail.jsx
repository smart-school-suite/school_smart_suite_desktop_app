import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { NotFoundError } from "../../components/errors/Error";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetGradeScaleDetails } from "../../hooks/gradeScale/useGetGradeScaleCategoryDetails";
import { formatDate } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
import { EXAM_TYPE_LABEL } from "@/constants";

const examTypeLabel = (type) => (type ? tr(EXAM_TYPE_LABEL[type] ?? type) : "N/A");
const statusLabel = (status) => (status === "active" ? tr("Active") : status === "inactive" ? tr("Inactive") : status ?? "N/A");
function GradeScaleCategoryDetail({ handleClose, drawerData }) {
  const {
    data: details,
    isLoading,
    error,
  } = useGetGradeScaleDetails(drawerData.id);
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isLoading ? (
          <div className="d-flex flex-column gap-2 px-2">
            <div className="d-flex flex-column gap-4">
              {[...Array(4)].map((_, index) => (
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
            <div className="drawer-content px-2 pt-3">
              <div className="d-flex flex-column gap-3">
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Grade Scale Title</T></span>
                    <span className="fw-medium">{details?.data?.system_grade_category?.title}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Exam Type</T></span>
                    <span className="fw-medium">{examTypeLabel(details?.data?.system_grade_category?.exam_type)}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Exam Max Score</T></span>
                    <span className="fw-medium">{details?.data?.max_score ?? "N/A"}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Configuration Status</T></span>
                    <span className="fw-medium">{details?.data?.is_configured ? tr("Configured") : tr("Not Configured")}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Status</T></span>
                    <span className="fw-medium">{statusLabel(details?.data?.status)}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Created At</T></span>
                    <span className="fw-medium">{formatDate(details?.data?.created_at)}</span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex align-items-center justify-content-between w-100">
                  <div className="d-flex flex-column">
                    <span className="text-iron-500"><T>Updated At</T></span>
                    <span className="fw-medium">{formatDate(details?.data?.updated_at)}</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="drawer-footer font-size-sm">
              <div className="d-flex flex-column w-100">
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.2}
                />
                <div className="d-flex flex-row align-items-center justify-content-between py-3 px-2">
                  <Button variant="ghost" onClick={() => handleClose()}>
                    <T>Close</T>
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
export default GradeScaleCategoryDetail;
