import { DRAWER_SIZE } from "@/constants/ui";
import { motion } from "framer-motion";
import { useMemo } from "react";
import { useSelector } from "react-redux";
import { Outlet, useNavigate } from "react-router-dom";
import Button from "../components/Buttons/Button";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import JobPopOver from "../components/Popover/JobPopover";
import CreateCourse from "../DrawerContent/Course/CreateCourse";
import CreateJointCourse from "../DrawerContent/JointCourse/CreateJointCourse";
import { CourseIcon } from "../icons/Icons";
import { COURSE_IMPORT_TRIGGER_MAP } from "../utils/maps/course/courseImportTriggerMap";
import T, { tr } from "../i18n/T";
function CourseLayout() {
  const darkMode = useSelector((state) => state.theme.darkMode);
  const navigate = useNavigate();
  const sideBarData = [
    {
      title: "Course",
      path: "/courses",
    },
    {
      title: "Joint Course",
      path: "/joint-course",
    },
    {
      title: "Joint Course Timetable",
      path: "/joint-course-timetable",
    },
  ];
  const ImportTrigger = useMemo(() => {
    const path = location.pathname;
    return COURSE_IMPORT_TRIGGER_MAP[path]?.component || null;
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
                <CourseIcon />
              </div>
              <span className="font-size-sm fw-semibold"><T>Manage Courses</T></span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2">
              <JobPopOver category={"Course"} />
              {ImportTrigger && <ImportTrigger />}
              {location.pathname === sideBarData[0].path ? (
                <DrawerTrigger
                  title={tr("Create Course")}
                  placement="right"
                  drawerChildren={CreateCourse}
                  size={DRAWER_SIZE.MD}
                >
                  <Button className="text-capitalize">
                    <span><T>create course</T></span>
                  </Button>
                </DrawerTrigger>
              ) : location.pathname === sideBarData[1].path ? (
                <DrawerTrigger
                  title={tr("Create Joint Course")}
                  placement="right"
                  drawerChildren={CreateJointCourse}
                  size="lg"
                >
                  <Button className="text-capitalize">
                    <span><T>Create Joint Course</T></span>
                  </Button>
                </DrawerTrigger>
              ) : null}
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
        <div className="h-100" style={{ minHeight: 0 }}>
          <Outlet />
        </div>
      </main>
    </>
  );
}
export default CourseLayout;
