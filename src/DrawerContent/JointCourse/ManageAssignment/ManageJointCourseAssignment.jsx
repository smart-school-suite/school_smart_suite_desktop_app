import { Icon } from "@iconify/react";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import { SingleSpinner } from "../../../components/Spinners/Spinners";
import { useFormError } from "../../../hooks/form/useFormError";
import { useGetJointCourseAssignment } from "../../../hooks/jointCourse/useGetJointCourseAssignment";
import { useSaveJointCourseAssignment } from "../../../hooks/jointCourse/useSaveJointCourseAssignment";
import CourseAssignmentSummary from "./CourseAssignmentSummary";
import CurrentAssignment from "./CurrentAssignment";
import TeacherAvatar from "./TeacherAvatar";
import TeacherPicker from "./TeacherPicker";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
const VIEW = { OVERVIEW: "overview", SELECT: "select" };

const slide = (direction) => ({
  initial: { opacity: 0, x: direction * 16 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: direction * -16 },
  transition: { duration: 0.18, ease: "easeOut" },
});

function ManageJointCourseAssignment({ handleClose, drawerData }) {
  const courseId = drawerData?.id;
  const { data, isLoading, error, refetch, isFetching } =
    useGetJointCourseAssignment(courseId);
  const save = useSaveJointCourseAssignment(courseId);
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError("Couldn't update the assignment");

  const [view, setView] = useState(VIEW.OVERVIEW);
  const [selectedId, setSelectedId] = useState(null);
  const [justUpdatedId, setJustUpdatedId] = useState(null);

  const assignment = data?.data;
  const teachers = assignment?.teachers ?? [];
  // A course has one teacher; choosing another replaces them.
  const current = assignment?.current_teacher ?? null;
  const replacing = current;
  const selected =
    teachers.find((teacher) => teacher.id === selectedId) ?? null;
  const canConfirm =
    Boolean(selected?.eligible && !selected.is_current) && !save.isPending;

  const openPicker = () => {
    clearFormError();
    setSelectedId(null);
    setView(VIEW.SELECT);
  };

  const backToOverview = () => {
    clearFormError();
    setSelectedId(null);
    setView(VIEW.OVERVIEW);
  };

  const confirm = () => {
    if (!canConfirm) return;
    clearFormError();
    save.mutate(
      {
        teacherId: selected.id,
        replacingTeacherId: replacing?.id ?? null,
        teacherName: selected.name,
      },
      {
        onSuccess: () => {
          setJustUpdatedId(selected.id);
          setSelectedId(null);
          setView(VIEW.OVERVIEW);
        },
        onError: handleServerError,
      },
    );
  };

  return (
    <>
      <div className="drawer-content ps-2 pt-3 font-size-sm">
        <div className="d-flex flex-column gap-3">
          {isLoading ? (
            <div className="d-flex flex-column gap-3">
              <RectangleSkeleton
                width="100%"
                height="6.5rem"
                borderRadius={10}
              />
              <RectangleSkeleton width="100%" height="7rem" borderRadius={10} />
            </div>
          ) : error ? (
            <div>
              <span>
                <Icon icon="lucide:circle-alert" width={22} height={22} />
              </span>
              <span className="fw-semibold">
                {translateServer(error?.response?.data?.errors?.title) ??
                  "Couldn't load this course's assignment"}
              </span>
              <p className="jca-muted mb-0">
                {translateServer(error?.response?.data?.errors?.description) ??
                  "Check your connection and try again."}
              </p>
              <button type="button" onClick={() => refetch()}>
                {isFetching ? <SingleSpinner /> : "Try again"}
              </button>
            </div>
          ) : (
            <>
              {view === VIEW.OVERVIEW && (
                <CourseAssignmentSummary course={assignment.course} />
              )}
              <FormErrorBanner
                ref={errorBannerRef}
                error={formError}
                onDismiss={clearFormError}
                className="mb-0"
              />
              <AnimatePresence mode="wait" initial={false}>
                {view === VIEW.OVERVIEW ? (
                  <motion.section
                    key="overview"
                    className="d-flex flex-column gap-1"
                    {...slide(-1)}
                  >
                    <span><T>Assigned teacher</T></span>
                    <CurrentAssignment
                      teacher={current}
                      justUpdatedId={justUpdatedId}
                      onAssign={openPicker}
                      onChange={openPicker}
                    />
                  </motion.section>
                ) : (
                  <motion.div key="select" {...slide(1)}>
                    <Button variant="link" className="mb-3 fw-medium" onClick={backToOverview}>
                      <Icon icon="lucide:arrow-left" width={14} height={14} />
                      <span>
                        {current ? tr("Back to current assignment") : tr("Back")}
                      </span>
                    </Button>
                    <TeacherPicker
                      teachers={teachers}
                      selectedId={selectedId}
                      onSelect={setSelectedId}
                      replacing={replacing}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          )}
        </div>

      </div>
      {/* The submit action lives in the fixed footer so it stays visible however long the teacher list is. */}
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="var(--bs-border-color)" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between gap-2 p-2">
            <Button
              variant="ghost"
              onClick={() => (view === VIEW.SELECT ? backToOverview() : handleClose())}
              disabled={save.isPending}
            >
              <T>Cancel</T>
            </Button>
            {view === VIEW.SELECT && assignment && (
              <div className="d-flex flex-row align-items-center gap-2 min-w-0">
                <div className="d-flex flex-row align-items-center gap-2 min-w-0">
                  {selected ? (
                    <>
                      {replacing && (
                        <>
                          <TeacherAvatar teacher={replacing} size="sm" />
                          <span className="text-truncate">{replacing.name}</span>
                          <Icon icon="lucide:arrow-right" width={14} height={14} className="flex-shrink-0" />
                        </>
                      )}
                      <TeacherAvatar teacher={selected} size="sm" />
                      <span className="fw-medium text-truncate">{selected.name}</span>
                    </>
                  ) : (
                    <span className="text-iron-500 text-truncate">
                      {replacing ? `Select a teacher to replace ${replacing.name}` : "Select a teacher"}
                    </span>
                  )}
                </div>
                <Button
                  className="flex-shrink-0"
                  onClick={confirm}
                  disabled={!canConfirm}
                  loading={save.isPending}
                >
                  {replacing ? tr("Save Changes") : tr("Assign Teacher")}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default ManageJointCourseAssignment;