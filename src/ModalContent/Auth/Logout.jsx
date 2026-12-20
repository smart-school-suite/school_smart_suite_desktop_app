import { useTranslation } from "react-i18next";
import { useLogout } from "../../hooks/auth/useLogout";
import Button, { CloseButton } from "../../components/Buttons/Button";
function Logout({ handleClose }) {
  const { t } = useTranslation();
  const { mutate:logout, isPending } = useLogout();
  const handleLogout = () => {
     logout();
  }
  return (
    <>
      <div className="w-100">
        <div
          className="border-bottom rounded-top-4 p-2 d-flex flex-column justify-content-center"
          style={{ height: "6dvh", background: "#f9f9f9" }}
        >
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div>
              <span className="font-size-sm fw-semibold">
                {t("logout.title")}
              </span>
            </div>
            <CloseButton onClick={() => handleClose()} />
          </div>
        </div>
        <div className="px-1 d-flex flex-column gap-2 font-size-sm pt-3">
          <span className="fw-semibold">{t("logout.heading")}</span>
          <p>{t("logout.body")}</p>
        </div>
        <div className="mt-auto border-top p-2" style={{ height: "8dvh" }}>
          <div className="d-flex flex-row align-items-center justify-content-end gap-2 w-100">
            <Button variant="secondary" className="w-50" onClick={handleClose}>
              {t("cancel")}
            </Button>
            <Button
              className="w-50"
              onClick={() => {
                handleLogout();
              }}
              loading={isPending}
            >
              {t("logout.confirm")}
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
export default Logout;
