import { useState } from "react";
import { Icon } from "@iconify/react";
import { useUpdateAnnouncementCategory } from "../../hooks/announcement/useUpdateAnnouncementCategory";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateAnnouncementCategory({ handleClose, rowData }) {
  const { id:categoryId } = rowData;
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const {mutate:updateCategory, isPending} = useUpdateAnnouncementCategory();
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Announcement Category"));
  const handleUpdate = async () => {
     clearFormError();
     updateCategory({ categoryId, updateData:formData }, { onError: handleServerError })
  };
  return (
    <>
      <div className="w-100">
        <div className="d-flex flex-row align-items-center">
          <div className="block">
            <div className="d-flex flex-row align-items-center justify-content-between mb-3">
              <h5 className="m-0"><T>Update Category</T></h5>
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
          <label htmlFor=""><T>Title</T></label>
          <input
            type="text"
            className="form-control"
            name="name"
            placeholder={tr("Enter Announcement Title")}
            onChange={(e) => handleInputChange("name", e.target.value)}
          />
        </div>
        <div className="my-1">
          <label htmlFor=""><T>Description</T></label>
          <RichTextEditor
            value={formData.description}
            placeholder={tr("Enter Description")}
            optional
            onChange={(value) => handleInputChange("description", value)}
          />
        </div>
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="mt-2">
          <Button
            block
            onClick={() => {
              handleUpdate();
            }}
            loading={isPending}
          >
            <T>Update Category</T>
          </Button>
        </div>
      </div>
    </>
  );
}
export default UpdateAnnouncementCategory;
