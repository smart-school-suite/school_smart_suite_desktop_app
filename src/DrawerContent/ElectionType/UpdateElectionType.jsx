import { Icon } from "@iconify/react";
import { useState } from "react";
import {
    nameSchema,
    textareaSchema,
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import {
    TextInput
} from "../../components/FormComponents/InputComponents";
import { useUpdateElectionType } from "../../hooks/electionType/useUpdateElectionType";
import {
    hasNonEmptyValue,
    optionalValidateObject,
} from "../../utils/functions";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useFormError } from "../../hooks/form/useFormError";
import { RichTextEditor } from "../../components/FormComponents/RichTextEditor/RichTextEditor";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function UpdateElectionType({ drawerData, handleClose }) {
  const {
    id: electionTypeId,
    election_title: electionName,
    description,
  } = drawerData;
  const { mutate: updateElectionType, isPending } =
    useUpdateElectionType(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Update Election Type"));
  const [formData, setFormData] = useState({
    election_title: electionName || "",
    description: description || "",
  });
  const [isValid, setIsValid] = useState({
    election_title: "",
    description: "",
  });
  const handleStateChange = (field, value, stateFn) => {
    if (stateFn === setFormData) clearFormError();
    stateFn((prev) => ({ ...prev, [field]: value }));
  };
  const handleUpdate = () => {
    if (optionalValidateObject(isValid) == false) {
      setClientError(tr("Invalid Fields"), tr("Please Ensure All Fields Are Valid Before Submitting"));
      return;
    }
    if (hasNonEmptyValue(formData) == false) {
      setClientError(tr("Nothing To Update"), tr("Please Ensure Atleast One Field Is Updated Before Submitting"));
      return;
    }
    clearFormError();
    updateElectionType({ electionTypeId, updateData: formData }, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-3">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <div className="d-flex flex-row align-items-center justify-content-between mb-3">
            <span><T>Create Election Type</T></span>
            <span
              className="m-0"
              onClick={() => {
                handleClose();
              }}
            >
              <Icon icon="charm:cross" width="22" height="22" />
            </span>
          </div>
          <div>
            <label htmlFor="electiontypetitle" className="font-size-sm">
              <T>Title</T>
            </label>
            <TextInput
              placeholder={electionName}
              onChange={(value) =>
                handleStateChange("election_title", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("election_title", value, setIsValid)
              }
              validationSchema={nameSchema({
                min: 5,
                max: 200,
                required: true,
                messages: {
                  min: tr("Election Type Title Must Be Aleast 5 Characters Long"),
                  max: tr("Election Type Title Must Not Exceed 200 Characters"),
                  required: tr("Election Type Title Required"),
                },
              })}
              value={formData.title}
            />
          </div>
          <div>
            <label htmlFor="description" className="font-size-sm">
              <T>Description</T>
            </label>
            <RichTextEditor
              placeholder={description}
              onChange={(value) =>
                handleStateChange("description", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("description", value, setIsValid)
              }
              validationSchema={textareaSchema({
                required: true,
                min: 10,
                max: 500,
                messages: {
                  min: tr("Election Type Description Must Be Atleast 10 Characters Long"),
                  max: tr("Election Type Description Should Not Exceed 500 Characters Long"),
                  required: tr("Election Type Description Required"),
                },
              })}
              value={formData.description}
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
            <Button
              onClick={() => {
                handleUpdate();
              }}
              loading={isPending}
            >
              <T>Update Election Type</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default UpdateElectionType;
