import { motion } from "framer-motion";
import { Podium, ArrowUpFromLine } from "lucide-react";
import { useSelector } from "react-redux";
import { Outlet, useNavigate } from "react-router-dom";
import { ModalButton } from "../components/DataTableComponents/ActionComponent";
import JobPopOver from "../components/Popover/JobPopover";
import Button from "../components/Buttons/Button";
import T from "../i18n/T";
function PromotionLayout() {
      const darkMode = useSelector((state) => state.theme.darkMode);
      const navigate = useNavigate();
      const sideBarData = [
      {
        title: "Promotion Run",
        path: "/promotion-runs",
      },
      {
        title: "Promotion Records",
        path: "/promotion-student-record",
      },
      {
        title:"Graduation Batch",
        path: "/graduation-batch"
      },
      {
         title:"Graduation Record",
         path:"/graduation-record"
      },
      {
         title:"Alumni",
         path:"/alumni"
      }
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
                <Podium size={16} />
              </div>
              <span className="font-size-sm fw-semibold"><T>Manage Promotion</T></span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <JobPopOver category={"Resit Fee"} />
              <ModalButton
              >
                <Button variant="secondary" iconRight={ArrowUpFromLine}>
                  <T>Import</T>
                </Button>
              </ModalButton>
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
export default PromotionLayout;
