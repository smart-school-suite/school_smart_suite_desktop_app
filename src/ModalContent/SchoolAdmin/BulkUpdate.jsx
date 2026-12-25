import { useState } from "react";
import { Icon } from "@iconify/react";
import { useBulkUpdateSchoolAdminMutation } from "../../Slices/Asynslices/updateSlice";
import toast from "react-hot-toast";
import ToastSuccess from "../../components/Toast/ToastSuccess";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function BulkUpdate({ handleClose, data }) {
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError(tr("Failed To Bulk Update"));
  const [isUpdating, setIsUpdating] = useState(false);
  const [bulkUpdateSchoolAdmin] = useBulkUpdateSchoolAdminMutation();
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    last_name: "",
    first_name: "",
  });
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const handleBulkUpdate = async () => {
    setIsUpdating(true);
    const updateData = data.map((items) => ({
         id:items.id,
         email:formData.email,
         name:formData.name,
         last_name:formData.last_name,
         first_name:formData.first_name
    }))
    const formattedData = {
        school_admins: updateData,
      };
     try{
        await bulkUpdateSchoolAdmin(formattedData).unwrap();
        setIsUpdating(false);
        handleClose();
        toast.custom(
            <ToastSuccess 
              title={tr("Updated Successfully")}
              description={tr("School Admin Updated Sucessfully")}
            />
        )
     }
     catch(e){
        setIsUpdating(false);
        setClientError(tr("Update Failed"), tr("An error occurred while trying to update Admin"))
     }
  }
  return (
    <>
      <div className="w-100">
        <div className="d-flex flex-row align-items-center">
          <div className="block">
            <div className="d-flex flex-row align-items-center justify-content-between mb-3">
              <h5 className="m-0"><T>Bulk Update School Admin</T></h5>
              <span
                className="m-0"
                onClick={() => {
                  handleClose();
                }}
              >
                <Icon icon="charm:cross" width="22" height="22" />
              </span>
            </div>
            <span className="gainsboro-color font-size-sm">
              <T>Lorem ipsum dolor sit amet consectetur adipisicing elit. Autem
              harum nesciunt sunt</T>
            </span>
          </div>
        </div>
        <div className="my-1">
          <label htmlFor="email"><T>E-mail</T></label>
          <input
            type="email"
            className="form-control"
            placeholder="example@mail.com"
            name="email"
            onChange={(e) => handleInputChange("email", e.target.value)}
          />
        </div>
        <div className="my-1">
          <label htmlFor="firstName"><T>First Name</T></label>
          <input
            type="text"
            className="form-control"
            placeholder={tr("Jhone")}
            name="first_name"
            onChange={(e) => handleInputChange("first_name", e.target.value)}
          />
        </div>
        <div className="my-1">
          <label htmlFor="lastName"><T>Last Name</T></label>
          <input
            type="text"
            className="form-control"
            placeholder={tr("Doe")}
            name="last_name"
            onChange={(e) => handleInputChange("last_name", e.target.value)}
          />
        </div>
        <div className="my-1">
          <label htmlFor="fullNames"><T>Full Names</T></label>
          <input
            type="text"
            className="form-control"
            placeholder={tr("Jhone Doe")}
            name="name"
            onChange={(e) => handleInputChange("name", e.target.value)}
          />
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="mt-2">
          <Button block onClick={handleBulkUpdate} loading={isUpdating}><T>Update All School Admin</T></Button>
        </div>
      </div>
    </>
  );
}
export default BulkUpdate;
