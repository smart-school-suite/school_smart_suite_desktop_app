import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import { Outlet, useNavigate } from "react-router-dom";
import Button from "../components/Buttons/Button";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import ActivationCodePurchaseWizzard from "../DrawerContent/ActivationCode/ActivationCodePurchaseWizzard";
import { ActivationCodeIcon } from "../icons/Icons";
import T, { tr } from "../i18n/T";
import { DRAWER_SIZE } from "@/constants/ui";
function ActivationCodeLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const navigate = useNavigate();
  const sideBarData = [
    {
      title: "Activation Code",
      path: "/activation-code",
    },
    {
      title: "Teachers",
      path: "/activation-code/teacher",
    },
    {
      title: "Students",
      path: "/activation-code/student",
    },
    {
      title: "Usage",
      path: "/activation-code/usage",
    },
    {
      title: "Transactions",
      path: "/activation-code/transactions",
    },
  ];

  return (
    <>
      <main className="main-container gap-2">
        <div className="page-head">
          <div className="d-flex flex-row align-items-center justify-content-between">
            <div className="d-flex align-items-center gap-2">
              <div
                className={`${
                  darkMode ? "dark-mode-active" : "light-mode-active"
                } d-flex justify-content-center align-items-center`}
                style={{
                  width: "2rem",
                  height: "2rem",
                  borderRadius: "0.5rem",
                }}
              >
                <ActivationCodeIcon />
              </div>
              <span className="font-size-sm fw-semibold">
                <T>Manage Activation Code</T>
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <DrawerTrigger
                title={tr("Purchase Activation Code")}
                placement="right"
                drawerChildren={ActivationCodePurchaseWizzard}
                size={DRAWER_SIZE.LG}
                closeOnOutsideClick={false}
                closeOnEscape={false}
              >
                <Button className="text-capitalize">
                  <span><T>Purchase Activation Code</T></span>
                </Button>
              </DrawerTrigger>
            </div>
          </div>
          <div className="page-head__tabs d-flex flex-row align-items-center gap-4 font-size-sm">
            {sideBarData.map((tab) => {
              const isActive = location.pathname === tab.path;
              return (
                <div
                  key={tab.path}
                  className="d-flex flex-column gap-1 position-relative"
                >
                  <button
                    onClick={() => navigate(tab.path)}
                    className={`border-none transparent-bg transition-four-sec ${
                      isActive ? "color-primary fw-medium" : "text-muted"
                    }`}
                  >
                    <div className="d-flex flex-row align-items-center gap-1">
                      <span><T>{tab.title}</T></span>
                    </div>
                  </button>
                  <div
                    style={{
                      height: "0.1rem",
                      width: "100%",
                      position: "relative",
                    }}
                  >
                    {isActive ? (
                      <motion.div
                        layoutId="activeUnderline"
                        className="position-absolute start-0 end-0 bottom-0"
                        style={{
                          height: "0.1rem",
                          background: "#0ea7e9",
                        }}
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                      />
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="h-100">
          <Outlet />
        </div>
      </main>
    </>
  );
}
export default ActivationCodeLayout;
