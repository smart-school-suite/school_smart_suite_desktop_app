import { useCreateAnnouncementTag } from "../../hooks/announcement/useCreateAnnouncementTag";
import { Icon } from "@iconify/react";
import { useState } from "react";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateAnnouncementTag({ handleClose, rowData }) {
  const [formData, setFormData] = useState({
    name: "",
  });
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const { mutate: createTag, isPending } = useCreateAnnouncementTag(handleClose);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Announcement Tag"));
  const handleSubmit = async () => {
    clearFormError();
    createTag(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="w-100">
        <div className="d-flex flex-row align-items-center">
          <div className="block">
            <div className="d-flex flex-row align-items-center justify-content-between mb-3">
              <h5 className="m-0"><T>Create Announcement Tag</T></h5>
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
            placeholder={tr("Enter Announcement Tag Name")}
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
          <Button
            block
            onClick={() => {
              handleSubmit();
            }}
            loading={isPending}
          >
            <T>Create Tag</T>
          </Button>
        </div>
      </div>
    </>
  );
}
export default CreateAnnouncementTag;
