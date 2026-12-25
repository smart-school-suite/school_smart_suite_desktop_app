import { RotateCw } from "lucide-react";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import useDesktopUpdate from "../../hooks/desktopUpdate/useDesktopUpdate";
import Button from "../Buttons/Button";
import ConfirmDialog from "../Modals/ConfirmDialog";
import CustomModal from "../Modals/Modal";

/**
 * Restarts into the downloaded update. Always asks first: forms across the app
 * keep unsaved input in their own state, so only the user knows what is open.
 */
export default function RestartButton({ size = "sm" }) {
  const { t } = useTranslation("settings");
  const { snapshot, restartAndInstall } = useDesktopUpdate();
  const [confirming, setConfirming] = useState(false);
  const [restarting, setRestarting] = useState(false);

  const handleRestart = async () => {
    setRestarting(true);
    await restartAndInstall();
    // Still here: the install could not start, and the state says why.
    setRestarting(false);
    setConfirming(false);
  };

  const busy = restarting || snapshot?.phase === "installing";
  return (
    <>
      <Button
        size={size}
        icon={RotateCw}
        loading={busy}
        disabled={snapshot?.phase !== "ready"}
        onClick={() => setConfirming(true)}
      >
        {t("updates.restart")}
      </Button>
      <CustomModal show={confirming} handleClose={() => !busy && setConfirming(false)}>
        <ConfirmDialog
          icon={RotateCw}
          title={t("updates.confirmTitle")}
          description={t("updates.confirmBody", { version: snapshot?.update?.version })}
          confirmLabel={t("updates.confirmRestart")}
          cancelLabel={t("updates.later")}
          onConfirm={handleRestart}
          onCancel={() => setConfirming(false)}
          isPending={busy}
          cancelDisabled={busy}
        />
      </CustomModal>
    </>
  );
}
