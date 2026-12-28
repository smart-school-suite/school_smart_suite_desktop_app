import { motion } from "framer-motion";
import { UserPlus } from "lucide-react";
import { useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import Button from "../components/Buttons/Button";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import JobPopOver from "../components/Popover/JobPopover";
import AddExistingTeacher from "../DrawerContent/Teacher/AddExistingTeacher";
import CreateTeacher from "../DrawerContent/Teacher/CreateTeacher";
import { TeacherIcon } from "../icons/Icons";
import { TEACHER_IMPORT_TRIGGER_MAP } from "../utils/maps/teacher/teacherImportMap";
import T, { tr } from "../i18n/T";
export const sideBarData = [
  { title: "Teacher", path: "/teacher" },
  { title: "Teacher Course", path: "/teacher-course" },
  { title: "Teacher Specialty", path: "/teacher-specialty" },
  { title: "Teacher Availability", path: "/teacher-availability" },
];

function TeacherLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const handleClose = () => setIsOpen(false);
  const ImportTrigger = useMemo(() => {
    const path = location.pathname;
    return (
      TEACHER_IMPORT_TRIGGER_MAP[path].component ||
      TEACHER_IMPORT_TRIGGER_MAP["/teacher"].component
    );
  }, [location.pathname]);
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
                <TeacherIcon />
              </div>
              <span className="font-size-sm fw-semibold"><T>Manage Teachers</T></span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <JobPopOver category="Teacher" />
              <ImportTrigger />
              {location.pathname === sideBarData[0].path && (
                <DrawerTrigger
                  title={tr("Add Existing Teacher")}
                  placement="right"
                  drawerChildren={AddExistingTeacher}
                  size="md"
                >
                  <Button variant="secondary" icon={UserPlus}>
                    <T>Add existing</T>
                  </Button>
                </DrawerTrigger>
              )}
              {location.pathname === sideBarData[0].path && (
                <DrawerTrigger
                  title={tr("Create Teacher")}
                  placement="right"
                  drawerChildren={CreateTeacher}
                  size="lg"
                >
                  <Button className="text-capitalize">
                    <span><T>create teacher</T></span>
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
        {/* min-height: 0 lets the page shrink to the space left under the header,
            so long lists scroll inside the page instead of overflowing it */}
        <div className="flex-grow-1" style={{ minHeight: 0 }}>
          <Outlet />
        </div>
      </main>
    </>
  );
}

export default TeacherLayout;
