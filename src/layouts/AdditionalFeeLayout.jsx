import { Outlet } from "react-router-dom";
import { MoneyIcon } from "../icons/Icons";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import JobPopOver from "../components/Popover/JobPopover";
import { useLocation, useNavigate } from "react-router-dom";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import CreateAdditionalFeeCategory from "../DrawerContent/AdditionalFeeCategory/CreateAdditionalFeeCategory";
import Button from "../components/Buttons/Button";
import { useMemo } from "react";
import { ADDITIONAL_FEE_IMPORT_TRIGGER_MAP } from "../utils/maps/additionalFee/additionalFeeImportMap";
import T, { tr } from "../i18n/T";
const CATEGORY_PATH = "/additional-fee/category";
function AdditionalFeeLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const navigate = useNavigate();
  const location = useLocation();
  const ImportTrigger = useMemo(
    () =>
      (ADDITIONAL_FEE_IMPORT_TRIGGER_MAP[location.pathname] ??
        ADDITIONAL_FEE_IMPORT_TRIGGER_MAP["/additional-fees"]).component,
    [location.pathname],
  );
  const sideBarData = [
    {
      title: "Fee Payment",
      path: "/additional-fees",
    },
    {
      title: "Transactions",
      path: "/additionalfee-transactions",
    },
    {
      title: "Bill Student",
      path: "/additional-fee/student-billing",
    },
    {
      title: "Category",
      path: "/additional-fee/category",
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
                <MoneyIcon />
              </div>
              <span className="font-size-sm fw-semibold">
                <T>Manage Additional Fee</T>
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <JobPopOver category={"Additional Fee"} />
              <ImportTrigger />
              {location.pathname === CATEGORY_PATH && (
                <DrawerTrigger
                  title={tr("Create Additional Fee Category")}
                  placement="right"
                  drawerChildren={CreateAdditionalFeeCategory}
                >
                  <Button className="text-capitalize">
                    <span><T>Create Category</T></span>
                  </Button>
                </DrawerTrigger>
              )}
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
export default AdditionalFeeLayout;
