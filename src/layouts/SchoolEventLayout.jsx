import { DRAWER_SIZE } from "@/constants/ui";
import { motion } from "framer-motion";
import { CalendarHeart } from "lucide-react";
import { useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Buttons/Button";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import CreateEventWizzard from "../DrawerContent/SchoolEvent/CreateSchoolEvent/CreateEventWizzard";
import CreateCategory from "../DrawerContent/EventCategory/CreateCategory";
import { useGetSchoolEventSummary } from "../hooks/schoolEvent/useGetSchoolEvents";
import T, { tr } from "../i18n/T";
const CATEGORY_PATH = "/event-categories";

function SchoolEventLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const navigate = useNavigate();
  const location = useLocation();
  const onCategories = location.pathname === CATEGORY_PATH;
  const { data: summary, isLoading } = useGetSchoolEventSummary();
  const count = (key) => (isLoading ? 0 : (summary?.data?.[key] ?? 0));
  const sideBarData = [
    {
      title: "All",
      path: "/events",
      count:
        count("draft") + count("active") + count("expired") + count("scheduled"),
    },
    { title: "Scheduled", path: "/schedule-event", count: count("scheduled") },
    { title: "Active", path: "/active-event", count: count("active") },
    { title: "Draft", path: "/draft-event", count: count("draft") },
    { title: "Expired", path: "/expired-event", count: count("expired") },
    { title: "Category", path: CATEGORY_PATH },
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
                <CalendarHeart size={16} strokeWidth={1}/>
              </div>
              <span className="font-size-sm fw-semibold"><T>Manage School Events</T></span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              {onCategories ? (
                <DrawerTrigger
                  key="category"
                  title={tr("Create Event Category")}
                  placement="right"
                  drawerChildren={CreateCategory}
                >
                  <Button className="text-capitalize">
                    <span><T>Create Category</T></span>
                  </Button>
                </DrawerTrigger>
              ) : (
                <DrawerTrigger
                  key="event"
                  title={tr("Create School Event")}
                  placement="right"
                  drawerChildren={CreateEventWizzard}
                  closeOnOutsideClick={false}
                  closeOnEscape={false}
                  showHeader={false}
                  size={DRAWER_SIZE.LG}
                >
                  <Button className="text-capitalize">
                    <span><T>Create Event</T></span>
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
                      <span>{tab?.count}</span>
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
export default SchoolEventLayout;
