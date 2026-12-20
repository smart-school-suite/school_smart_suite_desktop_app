import { Icon } from "@iconify/react";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
function SetttingLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const sideBarData = [
    {
      id: 1,
      title: t("tabs.general", { ns: "settings" }),
      path: "/settings/general-settings",
    },
    {
      id: 2,
      title: t("tabs.display", { ns: "settings" }),
      path: "/settings/display",
    },
    {
      id: 3,
      title: t("tabs.profile", { ns: "settings" }),
      path: "/settings/profile",
    },
    {
      id: 5,
      title: t("tabs.school", { ns: "settings" }),
      path: "/settings/school",
    },
    {
      id: 6,
      title: t("tabs.subscriptions", { ns: "settings" }),
      path: "/settings/subscription",
    },
    {
      id: 8,
      title: t("tabs.appConfigurations", { ns: "settings" }),
      path: "/settings/app-settings",
    },
  ];
  return (
    <>
      <main className="main-container gap-2">
        <div className="page-head">
          <div className="p-2 d-flex flex-row align-items-center justify-content-between">
            <div className="d-flex flex-row align-items-center gap-2">
              <div
                style={{
                  width: "2.5rem",
                  height: "2.5rem",
                  borderRadius: "0.5rem",
                }}
                className={`${darkMode ? "dark-mode-active" : "light-mode-active"} d-flex flex-row align-items-center justify-content-center`}
              >
                <Icon icon="lsicon:setting-outline" />
              </div>
              <div className="d-flex flex-column">
                <span className="fw-semibold font-size-sm">{t("settings")}</span>
              </div>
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
                      <span>{tab.title}</span>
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
        <div className="w-100 flex-grow-1" style={{ minHeight: 0 }}>
          <Outlet />
        </div>
      </main>
    </>
  );
}
export default SetttingLayout;
