import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { NotFoundError } from "../../components/errors/Error";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useGetEventCategoryDetails } from "../../hooks/eventCategory/useGetEventCategoryDetails";
import { formatISODate } from "../../utils/functions";
import RichTextContent from "../../components/TextComponents/RichTextContent";
import Button from "../../components/Buttons/Button";
import T from "../../i18n/T";
import { translateServer } from "../../i18n/serverText";
function CategoryDetails({ handleClose, drawerData }) {
  const { id: categoryId } = drawerData;
  const {
    data: eventCategoryDetails,
    isLoading,
    error,
  } = useGetEventCategoryDetails(categoryId);
  return (
    <>
      <div className="drawer-content font-size-sm px-2 pt-3">
        {isLoading ? (
          <div className="d-flex flex-column gap-1">
            {[...Array(3)].map((index) => (
              <RectangleSkeleton
                width="100%"
                height="10dvh"
                speed={0.5}
                key={index}
              />
            ))}
          </div>
        ) : error ? (
          <NotFoundError
            title={translateServer(error?.response?.data?.errors?.title)}
            description={translateServer(error?.response?.data?.errors?.description)}
          ></NotFoundError>
        ) : (
          <div>
            <div>
              <div className="d-flex flex-column gap-1">
                <span><T>Title</T></span>
                <span>{eventCategoryDetails.data.name}</span>
              </div>
            </div>
            <hr />
            <div>
              <div className="d-flex flex-column gap-1">
                <span><T>Description</T></span>
                <RichTextContent content={eventCategoryDetails.data.description} />
              </div>
            </div>
            <hr />
            <div>
              <div className="d-flex flex-column gap-1">
                <span><T>Created At</T></span>
                <span>
                  {formatISODate(eventCategoryDetails.data.created_at)}
                </span>
              </div>
            </div>
            <hr />
            <div>
              <div className="d-flex flex-column gap-1">
                <span><T>Updated At</T></span>
                <span>
                  {formatISODate(eventCategoryDetails.data.updated_at)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.4} />
          <div className="d-flex flex-row align-items-center justify-content-between py-3 px-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CategoryDetails;
