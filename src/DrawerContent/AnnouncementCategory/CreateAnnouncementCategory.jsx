import { useRef, useState } from "react";
import { useCreateAnnouncementCategory } from "../../hooks/announcement/useCreateAnnouncementCategory";
import {
  TextInput,
} from "../../components/FormComponents/InputComponents";
import {
  nameSchema,
  textareaSchema,
} from "../../utils/validation";
import { allFieldsValid } from "../../utils/functions";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateAnnouncementCategory({ handleClose }) {
  const titleRef = useRef();
  const descriptionRef = useRef();
  const [formData, setFormData] = useState({
    name: "",
  });
  const [isValid, setIsValid] = useState({
    name: null,
  });
  const handlePrevalidation = async () => {
    const title = await titleRef.current.triggerValidation();
    const description = await descriptionRef.current.triggerValidation();
    return {
      title,
      description,
    };
  };
  const { mutate: createCategory, isPending } =
    useCreateAnnouncementCategory(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Announcement Category"));

  const handleInputChange = (field, value, stateFn) => {
    stateFn((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields 1"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isValid)) {
      setClientError(tr("Invalid Fields 2"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    clearFormError();
    createCategory(formData, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content px-2 pt-3">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-2">
          <div>
            <label htmlFor="title" className="font-size-sm">
              <T>Title</T>
            </label>
            <TextInput
              onChange={(value) =>
                handleInputChange("name", value, setFormData)
              }
              validationSchema={nameSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  min: tr("Category Title Must Be Atleast 3 Characters Long"),
                  max: tr("Category Title Must Not Exceed 150 Characters"),
                  required: tr("Category Title Required"),
                },
              })}
              onValidationChange={(value) =>
                handleInputChange("name", value, setIsValid)
              }
              placeholder={"e.g Graduation & Awards Ceremonies"}
              value={formData.name}
              ref={titleRef}
            />
          </div>
          <div>
            <label htmlFor="description" className="font-size-sm">
              <T>Description</T>
            </label>
            <RichTextEditor
              onChange={(value) =>
                handleInputChange("description", value, setFormData)
              }
              validationSchema={textareaSchema({
                min: 10,
                max: 500,
                required: true,
                messages: {
                  min: tr("Description Must Be Atleast 10 Characters Long"),
                  max: tr("Description Must Not Exceed 500 Characters"),
                  required: tr("Description Required"),
                },
              })}
              onValidationChange={(value) =>
                handleInputChange("name", value, setIsValid)
              }
              placeholder={tr("Enter Category Description")}
              value={formData.description}
              ref={descriptionRef}
            />
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose()}>
              <T>Cancel</T>
            </Button>
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Category</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateAnnouncementCategory;
