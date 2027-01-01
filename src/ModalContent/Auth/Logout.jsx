import { useTranslation } from "react-i18next";
import { LogOut } from "lucide-react";
import { useLogout } from "../../hooks/auth/useLogout";
import ConfirmDialog from "../../components/Modals/ConfirmDialog";

/** Confirms signing out. Built on the shared ConfirmDialog so it follows the theme in light and dark mode. */
function Logout({ handleClose }) {
  const { t } = useTranslation();
  const { mutate: logout, isPending } = useLogout();
  return (
    <ConfirmDialog
      icon={LogOut}
      title={t("logout.title")}
      confirmLabel={t("logout.confirm")}
      cancelLabel={t("cancel")}
      onConfirm={() => logout()}
      onCancel={handleClose}
      cancelDisabled={isPending}
      isPending={isPending}
    >
      <div className="d-flex flex-column gap-1">
        <span className="fw-semibold">{t("logout.heading")}</span>
        <p className="m-0 text-iron-600" style={{ lineHeight: 1.6 }}>
          {t("logout.body")}
        </p>
      </div>
    </ConfirmDialog>
  );
}
export default Logout;
