import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { NotFoundError } from "../../components/errors/Error";
import { useGetDepartmentDetails } from "../../hooks/department/useGetDepartmentDetails";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function DepartmentDetails({ handleClose, drawerData }) {
  const {
    data: departmentDetails,
    isLoading,
    error,
  } = useGetDepartmentDetails(drawerData.id);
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
            <div className="drawer-content ps-2 font-size-sm">
              <div className="d-flex align-items-center justify-content-between my-2 w-100">
                <div className=" py-2 d-flex flex-column">
                  <span className="text-iron-500"><T>Department Name</T></span>
                  <span>
                    {departmentDetails.data.department_name}
                  </span>
                </div>
              </div>
              <hr />
              <div className="d-flex align-items-center justify-content-between my-2 w-100">
                <div className=" py-2 d-flex flex-column">
                  <span className="text-iron-500">
                    <T>Department Description</T>
                  </span>
                  <RichTextContent content={departmentDetails.data.description} />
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
export default DepartmentDetails;
