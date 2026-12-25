import { useRef, useState } from "react";
import HorizontalDashedLine from "../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import { useCreateElectionRole } from "../../hooks/electionRole/useCreateElectionRole";
import { useFormError } from "../../hooks/form/useFormError";
import PositionForm, { positionFromRole, positionToPayload } from "./PositionForm";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
function CreateElectionRole({ handleClose, drawerData }) {
  const [form, setForm] = useState(() => positionFromRole({ election_type: drawerData?.electionType }));
  const formRef = useRef();
  const { mutate: createPosition, isPending } = useCreateElectionRole(handleClose);
  const { formError, errorBannerRef, setClientError, handleServerError, clearFormError } =
    useFormError(tr("Failed To Create Position"));

  const handleSubmit = async () => {
    clearFormError();
    if (!(await formRef.current?.validate())) {
      setClientError(tr("Check the position details"), tr("Some fields are missing or invalid."));
      return;
    }
    createPosition(positionToPayload(form), { onError: handleServerError });
  };

  return (
    <>
      <div className="drawer-content px-2 pt-2 pb-4">
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-3" />
        <PositionForm ref={formRef} value={form} onChange={(next) => { clearFormError(); setForm(next); }} />
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => handleClose?.()}><T>Cancel</T></Button>
            <Button onClick={handleSubmit} loading={isPending}><T>Create Position</T></Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default CreateElectionRole;
