import { useGetHallDetail } from "../../hooks/hall/useGetHallDetail";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { Fragment } from "react";
import { format, parseISO } from "date-fns";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import Button from "../../components/Buttons/Button";
import { NotFoundError } from "../../components/errors/Error";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function HallDetails({ handleClose, drawerData }) {
  const {
    data: hallDetails,
    isLoading,
    error,
  } = useGetHallDetail(drawerData.id);
  return (
    <>
      <div
        className="font-size-sm d-flex flex-column gap-4 pt-2"
        style={{ flex: 1, minHeight: 0 }}
      >
        {isLoading ? (
          <div className="d-flex flex-column gap-2">
            {[...Array(4)].map((_, index) => (
              <Fragment key={index}>
                <RectangleSkeleton width="30%" height="1dvh" />
                <RectangleSkeleton width="100%" height="4dvh" />
              </Fragment>
            ))}
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          ></NotFoundError>
        ) : (
          <>
            <div className="drawer-content px-2">
              <div className="d-flex flex-column gap-3">
                <div className="d-flex flex-column gap-1">
                  <span className="font-size-sm"><T>Hall Name</T></span>
                  <span className="font-size-sm fw-medium">
                    {hallDetails?.data?.name}
                  </span>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-column gap-1">
                  <span className="font-size-sm"><T>Hall Capacity</T></span>
                  <span className="font-size-sm fw-medium">
                    {hallDetails?.data?.capacity}
                  </span>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-column gap-1">
                  <span className="font-size-sm"><T>Hall Location</T></span>
                  <span className="font-size-sm fw-medium">
                    {hallDetails?.data?.location}
                  </span>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-column gap-3">
                  <div className="d-flex flex-column gap-1">
                    <span className="font-size-sm"><T>Hall Type</T></span>
                    <div className="d-flex flex-row align-items-center flex-wrap gap-2">
                      {hallDetails?.data?.types?.map((items) => (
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
                  <span className="font-size-sm gainsboro-color">
                    <T>System Info</T>
                  </span>
                  <div className="d-flex flex-column gap-1">
                    <span className="font-size-sm"><T>Created At</T></span>
                    <span className="font-size-sm fw-medium">
                      {hallDetails?.data?.created_at
                        ? format(
                            parseISO(hallDetails.data.updated_at),
                            "d MMM yyyy, h:mm a",
                          )
                        : "N/A"}
                    </span>
                  </div>
                </div>
                <HorizontalDashedLine
                  dashed={false}
                  color="#ccc"
                  thickness={0.5}
                />
                <div className="d-flex flex-column gap-1">
                  <span className="font-size-sm"><T>Updated At</T></span>
                  <span className="font-size-sm fw-medium">
                    {hallDetails?.data?.updated_at
                      ? format(
                          parseISO(hallDetails.data.updated_at),
                          "d MMM yyyy, h:mm a",
                        )
                      : "N/A"}
                  </span>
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
export default HallDetails;
