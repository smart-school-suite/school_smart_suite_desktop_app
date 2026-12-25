import { useCallback, useRef, useState } from "react";
import {
  numberSchema,
  titleSchema
} from "../../utils/validation";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import { MultiSelectDropdown } from "../../components/Dropdowns/Dropdowns";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import {
  NumberInput,
  TextInput,
} from "../../components/FormComponents/InputComponents";
import { useFormError } from "../../hooks/form/useFormError";
import { useCreateHall } from "../../hooks/hall/useCreateHall";
import { useGetHallTypes } from "../../hooks/hall/useGetHallTypes";
import { allFieldsValid } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateHall({ handleClose }) {
  const { mutate: createHall, isPending } = useCreateHall(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Hall"));
  const { data: hallTypes, isLoading: isHallTypeLoading } = useGetHallTypes();
  const nameRef = useRef();
  const locationRef = useRef();
  const capacityRef = useRef();
  const typeRef = useRef();

  const handlePrevalidation = async () => {
    const name = await nameRef.current.triggerValidation();
    const location = await locationRef.current.triggerValidation();
    const capacity = await capacityRef.current.triggerValidation();
    const type = await typeRef.current.triggerValidation();
    return {
      name,
      location,
      capacity,
      type,
    };
  };
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    capacity: "",
    type: [],
  });
  const [isFieldValid, setFieldValid] = useState({
    name: null,
    location: null,
    capacity: null,
  });

  const [error, setError] = useState({
    type: null,
  });

  const handleStateChange = useCallback((field, value, stateFn) => {
    stateFn((prev) => ({ ...prev, [field]: value }));
  }, []);

  const handleSubmit = async () => {
    const prevalidation = await handlePrevalidation();
    if (!allFieldsValid(prevalidation)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }
    if (!allFieldsValid(isFieldValid)) {
      setClientError(tr("Invalid Fields"), tr("Some Fields Seem To Be Invalid Please Go Through the form and try again"));
      return;
    }

    const payload = {
      name: formData.name,
      location: formData.location,
      capacity: formData.capacity,
      typeIds: formData.type.map((items) => ({
        type_id: items.id,
      })),
    };

    clearFormError();
    createHall(payload, { onError: handleServerError });
  };
  return (
    <>
      <div className="drawer-content ps-2 pt-2">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div className="d-flex flex-column gap-3">
          <div>
            <label htmlFor="courseTitle" className="font-size-sm">
              <T>Hall Name</T>
            </label>
            <TextInput
              placeholder={"e.g Amphitheater hall"}
              onChange={(value) =>
                handleStateChange("name", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("name", value, setFieldValid)
              }
              validationSchema={titleSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  required: tr("Hall Name Required"),
                  min: tr("Hall Name Must Be Atleast 3 Characters Long"),
                  max: tr("Hall Name Must Not Exceed 150 Characters"),
                },
              })}
              ref={nameRef}
              value={formData.name}
            />
          </div>
          <div>
            <label htmlFor="hallLocation" className="font-size-sm">
              <T>Hall Location</T>
            </label>
            <TextInput
              placeholder={"e.g Block C"}
              onChange={(value) =>
                handleStateChange("location", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("location", value, setFieldValid)
              }
              validationSchema={titleSchema({
                min: 3,
                max: 150,
                required: true,
                messages: {
                  required: tr("Hall Location Required"),
                  min: tr("Hall Location Name Must Be Atleast 3 Characters Long"),
                  max: tr("Hall Location Name Must Not Exceed 150 Characters"),
                },
              })}
              ref={locationRef}
              value={formData.location}
            />
          </div>
          <div>
            <label htmlFor="hallCapacity" className="font-size-sm">
              <T>Hall Capacity</T>
            </label>
            <NumberInput
              placeholder={"e.g 100"}
              onChange={(value) =>
                handleStateChange("capacity", value, setFormData)
              }
              onValidationChange={(value) =>
                handleStateChange("capacity", value, setFieldValid)
              }
              validationSchema={numberSchema({
                min: 1,
                max: 5000,
                required: true,
                messages: {
                  required: tr("Hall Capacity Required"),
                  min: tr("Hall Capacity Must Be Atleast 1"),
                  max: tr("Hall Capacity Must Not Exceed 5000"),
                },
              })}
              ref={capacityRef}
              value={formData.capacity}
            />
          </div>
          <div>
            <label htmlFor="hallType" className="font-size-sm">
              <T>Hall Type</T>
            </label>
            <MultiSelectDropdown
              data={hallTypes?.data || []}
              value={formData.type}
              displayKey={["name", "description"]}
              valueKey={["id"]}
              direction="up"
              isLoading={isHallTypeLoading}
              placeholder={tr("Select Hall Type")}
              errorMessage={tr("Hall Type Required")}
              onSelect={(value) =>
                handleStateChange("type", value, setFormData)
              }
              onError={(error) => handleStateChange("type", error, setError)}
              error={error.type}
              optional={false}
              ref={typeRef}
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
            <Button onClick={() => handleSubmit()} loading={isPending}><T>Create Hall</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default CreateHall;
