import { Icon } from "@iconify/react";
import { SingleSpinner } from "../../components/Spinners/Spinners";
import { useGetSchoolAdminDetails } from "../../hooks/schoolAdmin/useGetSchoolAdminDetails";
import { formatDate } from "../../utils/functions";
import T from "../../i18n/T";
const SchoolAdminDetails = ({  rowData, handleClose }) => {
  const { id:schoolAdminId } = rowData;
  const { data:schoolAdminDetails, isFetching} = useGetSchoolAdminDetails(schoolAdminId);
  if(isFetching){
    return <SingleSpinner />
  }
  return (
    <>
       <div>
        <div className="d-flex flex-row align-items-center justify-content-between mb-3 w-100">
            <span><T>School Admin Details</T></span>
            <span
              className="m-0"
              onClick={() => {
                handleClose();
              }}
            >
              <Icon icon="charm:cross" width="22" height="22" />
            </span>
          </div>
         <div className="d-flex flex-row align-items-center justify-content-center my-4">
              <div>
                <img src="./images/user.png" alt="" style={{ width:"5rem", height:"5rem" }} className="rounded-circle"/>
              </div>
         </div> 
         <div className="d-flex flex-column gap-2">
          <span className="font-size-sm"><T>Account Details</T></span>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Full Names</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.name || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>First Name</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.first_name || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Last Name</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.last_name || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Email</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.email || "N/A"}</span>
            </div>
            <hr />
          </div>
           <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Contact One</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.phone_one || "N/A"}</span>
            </div>
            <hr />
          </div>
           <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Contact Two</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.phone_two || "N/A"}</span>
            </div>
          </div>
         </div>
         <div className="d-flex flex-column gap-2">
           <span className="font-size-sm my-2"><T>Personal Details</T></span>
           <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Date Of Birth</T></span>
              <span className="fw-light gainsboro-color">{formatDate(schoolAdminDetails?.data?.date_of_birth) || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Address</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.address || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Cultural Background</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.cultural_background || "N/A"}</span>
            </div>
            <hr />
          </div>
          <div>
            <div className="d-flex flex-column font-size-sm">
              <span className="fw-medium"><T>Cultural Background</T></span>
              <span className="fw-light gainsboro-color">{schoolAdminDetails?.data?.cultural_background || "N/A"}</span>
            </div>
          </div>
         </div>
       </div>
    </>
  );
};
export default SchoolAdminDetails;
