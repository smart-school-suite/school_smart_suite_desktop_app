import toast from "react-hot-toast";
import ToastWarning from "../Toast/ToastWarning";
import {
  autoUpdate,
  flip,
  FloatingPortal,
  offset,
  shift,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { Icon } from "@iconify/react";
import NumberFlow from "@number-flow/react";
import { useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Coffee, GraduationCap, Users } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import SemesterTimetableError from "../../DrawerContent/SemesterTimetable/Error/SemesterTimetableError";
import LessonDetails from "../../DrawerContent/SemesterTimetable/LessonDetails";
import TimetableStatusBar from "./TimetableStatusBar";
import {
  isJointSlot,
  mergeJointSessions,
} from "../../utils/semesterTimetable/timetableSlots";
import { useGetSchoolSemesters } from "../../hooks/schoolSemester/useGetSchoolSemesters";
import { useGenerateSemesterTimetable } from "../../hooks/semesterTimetable/useGenerateSemesterTimetable";
import { useGetSemesterTimetableVersions } from "../../hooks/semesterTimetable/useGetSemesterTimetableVersion";
import { useGetTimetableSlots } from "../../hooks/semesterTimetable/useGetTimetableSlots";
import {
  setSchoolSemester,
  setTimetableVersion,
} from "../../Slices/SemesterTimetable/semesterTimetableSlice";
import {
  checkConfiguration,
  handleGenerateTimetable,
} from "../../utils/semesterTimetable/generateTimetable";
import {
  hasGeneratedTimetable,
  isGenerationStale,
  SCHEDULER_STATUS,
} from "../../utils/semesterTimetable/schedulerStatus";
import BreakPeriodCard from "../Card/BreakPeriodCard";
import PeriodCard from "../Card/PeriodCard";
import FreePeriodCard from "../Card/FreePeriodCard";
import { Drawer } from "../drawer/Drawer";
import DrawerTrigger from "../drawer/DrawerTrigger";
import { useSemesterJointCourses } from "../../hooks/semesterTimetable/useSemesterJointCourses";
import { breaksIncomplete, describeBreaks } from "../../utils/semesterTimetable/breakMode";
import ConstraintSummary from "../Timetable/ConstraintSummary";
import { useGetSemesterTimetableConstraints } from "../../hooks/semesterTimetable/useGetSemesterTimetableConstraint";
import { semesterTimetableConstraintMap } from "../../utils/maps/semesterTimetable/importSemesterTimetableMap";
import RectangleSkeleton from "../SkeletonPageLoader/RectangularSkeleton";
import { SingleSpinner } from "../Spinners/Spinners";
import Button from "../Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
// `progress` is the latest realtime event for the selected version (or null).
// What is rendered is decided by the version's scheduler_status alone, so a
// missing or late event can never leave the page in the wrong state.
function TimetableGridWrapper({ progress = null }) {
  const semesterTimetable = useSelector((state) => state.semesterTimetable);
  const schoolSemester = semesterTimetable?.schoolSemester;
  const timetableVersion = semesterTimetable?.timetableVersion;
  const schedulerStatus = timetableVersion?.scheduler_status;
  const dispatch = useDispatch();
  const { isLoading: isVersionsLoading } = useGetSemesterTimetableVersions(
    schoolSemester?.id,
  );

  const renderContent = () => {
    if (!schoolSemester) {
      return (
        <StatusMessage
          image="./sss-maskot/timetable.png"
          title={tr("Ready To Generate Timetable ?")}
          description={tr("Select a semester from the dropdown above to get started.")}
        />
      );
    }
    if (isVersionsLoading && !timetableVersion) {
      return <GridSkeleton sections={2} />;
    }
    if (hasGeneratedTimetable(timetableVersion)) {
      return <TimetableGrid />;
    }
    switch (schedulerStatus) {
      case SCHEDULER_STATUS.GENERATING:
        return (
          <GenerationProgress version={timetableVersion} progress={progress} />
        );
      case SCHEDULER_STATUS.FAILED:
        return (
          <StatusMessage
            image="./sss-maskot/error.png"
            title={tr("Timetable Generation Failed")}
            description={tr("Please click on the button below to view the list of errors")}
          >
            <div className="d-flex flex-row align-items-center gap-2">
              <GenerateButton label={tr("Try Again")} variant="outline" />
              <DrawerTrigger
                title={tr("Timetable review")}
                size={DRAWER_SIZE.LG}
                drawerChildren={SemesterTimetableError}
              >
                <Button>
                  <T>View and Fix Errors</T>
                </Button>
              </DrawerTrigger>
            </div>
          </StatusMessage>
        );
      case SCHEDULER_STATUS.ERROR:
        return (
          <StatusMessage
            image="./sss-maskot/error.png"
            title={tr("Timetable Generation Failed")}
            description={tr("Something went wrong while generating the timetable. Consider the diagnostic report to identify and resolve constraint conflicts, then try again.")}
          >
            <div className="d-flex flex-row align-items-center gap-2">
              <GenerateButton label={tr("Try Again")} variant="outline" />
              <DrawerTrigger
                title={tr("Timetable review")}
                size={DRAWER_SIZE.LG}
                drawerChildren={SemesterTimetableError}
              >
                <Button>
                  <T>View and Fix Errors</T>
                </Button>
              </DrawerTrigger>
            </div>
          </StatusMessage>
        );
      default:
        // "pending", or no version yet: generating creates one.
        return <TimetableGridPlaceholder />;
    }
  };

  return (
    <>
      <div
        style={{ width: "75%", height: "100%" }}
        className="d-flex flex-column align-items-center px-2 gap-2"
      >
        <div className="d-flex flex-row justify-content-center w-100">
          <SemesterDropdown
            onChange={(semester) => dispatch(setSchoolSemester(semester))}
            value={semesterTimetable.schoolSemester}
          />
        </div>
        {renderContent()}
      </div>
    </>
  );
}
export default TimetableGridWrapper;

function StatusMessage({ image, title, description, children }) {
  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center">
      <div className="d-flex flex-column align-items-center gap-2 text-center">
        <img
          src={image}
          alt="sss-timetable-maskot"
          style={{
            height: "150px",
            width: "150px",
            objectFit: "contain",
          }}
        />
        <span className="fw-semibold font-size-sm">{title}</span>
        {description && (
          <p className="text-muted font-size-sm mb-0">{description}</p>
        )}
        {children}
      </div>
    </div>
  );
}

function GridSkeleton({ sections = 1 }) {
  return [...Array(sections)].map((_items, index) => (
    <div className="d-flex flex-column w-100 gap-2" key={index}>
      <RectangleSkeleton height="2dvh" width="25%" />
      <div className="d-flex flex-row align-items-center gap-2 flex-wrap">
        {[...Array(4)].map((_items, slotIndex) => (
          <Fragment key={slotIndex}>
            <RectangleSkeleton height="18dvh" width="49%" />
          </Fragment>
        ))}
      </div>
    </div>
  ));
}

// Starts generation for the selected version (or a new one) and selects the
// version the API returns, which is already marked "generating".
function useStartGeneration() {
  const semesterTimetable = useSelector((state) => state.semesterTimetable);
  const dispatch = useDispatch();
  const { mutate: generateTimetable, isPending } =
    useGenerateSemesterTimetable();

  const { data: jointCourses } = useSemesterJointCourses(semesterTimetable.schoolSemester?.id);
  const missingJoint = jointCourses?.data?.summary?.not_configured_count ?? 0;

  const start = () => {
    if (isPending) return;
    // Generation stops on a joint course without a time: say so up front.
    if (missingJoint > 0) {
      toast.custom(
        <ToastWarning
          title={tr("Joint Courses Need A Time")}
          description={tr("{{missingJoint}} joint course{{value}} of this semester {{value2}} no time yet. Set {{value3}} on the joint course timetable, then generate.", { missingJoint, value: missingJoint === 1 ? "" : tr("s"), value2: missingJoint === 1 ? tr("has") : tr("have"), value3: missingJoint === 1 ? tr("it") : tr("them") })}
        />,
      );
      return;
    }
    handleGenerateTimetable(
      semesterTimetable.hard_constraints,
      generateTimetable,
      semesterTimetable.schoolSemester,
      semesterTimetable.timetableVersion,
      {
        onSuccess: (response) => {
          const version = response?.data?.version;
          if (version) dispatch(setTimetableVersion(version));
        },
      },
      semesterTimetable.soft_constraints,
    );
  };

  return {
    start,
    isPending,
    isConfigured: checkConfiguration(semesterTimetable.hard_constraints),
  };
}

function GenerateButton({ label = tr("Generate Timetable"), variant = "primary" }) {
  const { start, isPending, isConfigured } = useStartGeneration();
  if (!isConfigured) return null;
  return (
    <Button variant={variant === "outline" ? "outline" : "pressable"} onClick={start} disabled={isPending}>
      {isPending ? tr("Starting...") : label}
    </Button>
  );
}

function useNow(enabled, intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (!enabled) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [enabled, intervalMs]);
  return now;
}

function GenerationProgress({ version, progress }) {
  const queryClient = useQueryClient();
  const now = useNow(true);
  const isStale = isGenerationStale(version, progress?.receivedAt, now);

  if (isStale) {
    return (
      <StatusMessage
        image="./sss-maskot/error.png"
        title={tr("This Is Taking Longer Than Expected")}
        description={tr("We haven't received an update for this timetable in a while. The generation may have stopped. You can check again or start a new generation.")}
      >
        <div className="d-flex flex-row gap-2">
          <Button
            variant="secondary"
            onClick={() =>
              queryClient.invalidateQueries({
                queryKey: ["semester-timetable-versions"],
              })
            }
          >
            <T>Check Again</T>
          </Button>
          <GenerateButton label={tr("Generate Again")} />
        </div>
      </StatusMessage>
    );
  }

  const percentage = progress?.percentage ?? 0;
  const details = progress?.isFinal
    ? tr("Finalizing timetable...")
    : progress?.details || tr("Generating timetable...");

  return (
    <>
      <div className="d-flex flex-column w-100 gap-2">
        <GridSkeleton />
      </div>
      <div className="d-flex flex-row w-100 justify-content-start gap-2 align-items-center">
        <SingleSpinner classColor={"text-iron-700"} />
        <div className="d-flex flex align-items-center gap-1">
          <span className="font-size-sm fw-bold">{details}</span>
          <span className="font-size-sm fw-semibold">
            <NumberFlow value={percentage} /> %
          </span>
        </div>
      </div>
    </>
  );
}

/** Before the first generation: the defaults it will use; each opens its editor. */
function TimetableGridPlaceholder() {
  const semesterTimetable = useSelector((state) => state.semesterTimetable);
  const hardConstraints = semesterTimetable.hard_constraints;
  const { data: constraintList } = useGetSemesterTimetableConstraints();
  const [active, setActive] = useState(null);

  // The same editor drawer as the constraints list on the left.
  const constraintFor = (key) => {
    for (const category of constraintList?.data ?? []) {
      const found = category.constraints?.find((item) => item.key === key);
      if (found) return { ...found, category: category.category };
    }
    return null;
  };
  const editable = (key) => {
    const constraint = constraintFor(key);
    const entry = semesterTimetableConstraintMap[key];
    return constraint && entry && entry.ready !== false ? () => setActive(constraint) : undefined;
  };
  const Editor = active ? semesterTimetableConstraintMap[active.key]?.component : null;
  const { isConfigured } = useStartGeneration();
  const { data: jointCourses } = useSemesterJointCourses(semesterTimetable.schoolSemester?.id);

  const range = (start, end) => (start && end ? `${start} – ${end}` : tr("Not set"));
  const jointSummary = jointCourses?.data?.summary;
  const duration = hardConstraints?.schedule_period_duration_minutes?.duration_minutes;
  const rows = [
    {
      label: tr("Teaching hours"),
      value: range(hardConstraints?.operational_period?.start_time?.value, hardConstraints?.operational_period?.end_time?.value),
      onEdit: editable("operational_period"),
    },
    {
      label: tr("Period length"),
      value: duration ? `${duration} minutes` : tr("Not set"),
      onEdit: editable("schedule_period_duration_minutes"),
    },
    {
      label: tr("Breaks"),
      value: describeBreaks(hardConstraints?.break_period),
      onEdit: editable("break_period"),
    },
    // Read only: shown when the semester has joint courses.
    ...(jointSummary?.course_count
      ? [
          {
            label: tr("Joint courses"),
            value: jointSummary.not_configured_count
              ? tr("{{missing}} of {{total}} need a time", { missing: jointSummary.not_configured_count, total: jointSummary.course_count })
              : `${jointSummary.course_count} fixed`,
            onEdit: editable("required_joint_course_periods"),
          },
        ]
      : []),
  ];

  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center w-100">
      <div className="d-flex flex-column align-items-center gap-3" style={{ width: "min(30rem, 100%)" }}>
        <div className="d-flex flex-column align-items-center gap-1 text-center">
          <span className="fw-semibold">{isConfigured ? tr("Ready to generate") : tr("Set up the timetable")}</span>
          <span className="font-size-sm text-iron-500">
            {isConfigured
              ? tr("The timetable will be generated with these settings. Click one to change it.")
              : tr("Click a setting to configure it.")}
          </span>
        </div>
        <ConstraintSummary rows={rows} />
        <span className="font-size-xs text-iron-500 text-center">
          {jointSummary?.not_configured_count
            ? tr("Set the missing joint course times on the joint course timetable before generating.")
            : isConfigured
              ? tr("The other constraints are in the list on the left.")
              : breaksIncomplete(hardConstraints?.break_period)
              ? tr("Finish the break times, or choose \"No break periods\" in Breaks.")
              : tr("Set the teaching hours and period length to generate the timetable. Breaks are optional.")}
        </span>
        <GenerateButton />
      </div>
      <Drawer
        isOpen={Boolean(Editor)}
        onClose={() => setActive(null)}
        placement="right"
        size={DRAWER_SIZE.LG}
        title={active?.name}
        closeOnOutsideClick={false}
        showHeader={false}
      >
        {Editor && (
          <Editor
            handleClose={() => setActive(null)}
            constraint={active}
            drawerData={{ ...semesterTimetable.schoolSemester }}
          />
        )}
      </Drawer>
    </div>
  );
}
function TimetableGrid() {
  const timetableVersion = useSelector(
    (state) => state.semesterTimetable.timetableVersion,
  );
  const { data: timetable, isLoading: isTimetableLoading } =
    useGetTimetableSlots(timetableVersion?.id);
  // The lecture whose details are open: { slot, day, versionId }.
  const [lesson, setLesson] = useState(null);
  const lessonCount = useMemo(
    () =>
      (timetable?.data ?? []).reduce(
        (sum, day) =>
          sum +
          mergeJointSessions(day.slots ?? []).filter(
            (slot) => slot.slot_type !== "break" && slot.slot_type !== "free",
          ).length,
        0,
      ),
    [timetable],
  );
  return (
    <div className="d-flex flex-column w-100 gap-2 flex-grow-1 pb-2" style={{ minHeight: 0 }}>
      <div
        className="timetable-grid-container d-flex flex-column gap-4 flex-grow-1"
        style={{ minHeight: 0, maxHeight: "none" }}
      >
        {isTimetableLoading ? (
          <GridSkeleton sections={2} />
        ) : (
          timetable?.data?.map((day, index) => {
            const daySlots = mergeJointSessions(day.slots ?? []);
            const jointCount = daySlots.filter(isJointSlot).length;
            const freeCount = daySlots.filter((slot) => slot.slot_type === "free").length;
            return (
              <Fragment key={day.day ?? index}>
                <div className="d-flex flex-column gap-2">
                  <div className="d-flex flex-row align-items-baseline gap-2">
                    <span className="font-size-lg fw-bold text-capitalize">
                      {day.day}
                    </span>
                    {jointCount > 0 && (
                      <span className="d-inline-flex align-items-center gap-1 font-size-xs text-primary-700">
                        <Users size={12} />
                        {jointCount} joint {jointCount === 1 ? "course" : "courses"}
                      </span>
                    )}
                    {freeCount > 0 && (
                      <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500">
                        <Coffee size={12} />
                        {freeCount} free {freeCount === 1 ? "period" : "periods"}
                      </span>
                    )}
                  </div>
                  {/* Stretch, so every card in a row is as tall as the tallest one. */}
                  <div className="d-flex flex-row align-items-stretch gap-2 flex-wrap">
                    {daySlots.map((slot) =>
                      slot.slot_type === "break" ? (
                        <Fragment key={`${slot.start_time}-${slot.end_time}`}>
                          <BreakPeriodCard slot={slot} />
                        </Fragment>
                      ) : slot.slot_type === "free" ? (
                        <Fragment key={`${slot.start_time}-${slot.end_time}`}>
                          <FreePeriodCard slot={slot} />
                        </Fragment>
                      ) : (
                        <Fragment key={`${slot.start_time}-${slot.end_time}`}>
                          <PeriodCard
                            slot={slot}
                            onOpen={() => setLesson({ slot, day: day.day, versionId: timetableVersion?.id })}
                          />
                        </Fragment>
                      ),
                    )}
                  </div>
                </div>
              </Fragment>
            );
          })
        )}
      </div>
      <TimetableStatusBar slotCount={lessonCount} />
      <Drawer isOpen={Boolean(lesson)} onClose={() => setLesson(null)} placement="right" title={tr("Lecture Details")}>
        {lesson && <LessonDetails drawerData={lesson} handleClose={() => setLesson(null)} />}
      </Drawer>
    </div>
  );
}
function SemesterDropdown({
  value,
  defaultValue = null,
  onChange,
  buttonLabel,
}) {
  const {
    data: schoolSemesters,
    isLoading: isSchoolSemesterLoading,
    error: schoolSemesterError,
  } = useGetSchoolSemesters();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [internalValue, setInternalValue] = useState(defaultValue);
  const selected = value !== undefined ? value : internalValue;

  const { x, y, strategy, refs, context } = useFloating({
    open,
    onOpenChange: setOpen,
    placement: "bottom-start",
    middleware: [offset(8), flip(), shift({ padding: 8 })],
    whileElementsMounted: autoUpdate,
  });

  const dismiss = useDismiss(context, { outsidePress: true, escapeKey: true });
  const role = useRole(context, { role: "listbox" });
  const { getReferenceProps, getFloatingProps } = useInteractions([
    dismiss,
    role,
  ]);

  const semesters = schoolSemesters?.data ?? [];

  const filteredSemesters = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return semesters;
    return semesters.filter((s) => {
      const haystack = [
        s?.semester_name,
        s?.school_year,
        s?.specialty_name,
        s?.level_name,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query, semesters]);

  const handleSelect = (semester) => {
    if (value === undefined) setInternalValue(semester);
    onChange?.(semester);
    setQuery("");
    setOpen(false);
  };

  useEffect(() => {
    if (!selected || !semesters.length) return;
    const stillExists = semesters.some((s) => s?.id === selected?.id);
    if (!stillExists) {
      if (value === undefined) setInternalValue(null);
      setOpen(false);
    }
  }, [schoolSemesters]);

  const [hovered, setHovered] = useState(false);
  const semesterTitle = (semester) =>
    [semester?.semester_name, semester?.school_year].filter(Boolean).join(" ");
  const semesterMeta = (semester) =>
    [semester?.specialty_name, semester?.level_name].filter(Boolean).join(" · ");

  const borderColor = open
    ? "var(--primary-color-400)"
    : hovered
      ? "var(--semester-picker-border-hover)"
      : "var(--semester-picker-border)";

  return (
    <>
      <div className="d-flex flex-column gap-2" style={{ width: "50%" }}>
        <motion.button
          ref={refs.setReference}
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          className="semester-picker outline-none w-100 px-2 py-1 bg-white font-size-sm d-flex flex-row align-items-center gap-2 rounded-3 text-start transition-all duration-200"
          style={{
            border: `1px solid ${borderColor}`,
            boxShadow: open
              ? "0 0 0 3px var(--primary-color-100)"
              : hovered
                ? "0 1px 3px rgba(16, 24, 40, 0.08)"
                : "0 1px 2px rgba(16, 24, 40, 0.04)",
          }}
          whileTap={{ scale: 0.995 }}
          {...getReferenceProps({
            onMouseEnter: () => setHovered(true),
            onMouseLeave: () => setHovered(false),
            onClick: () => setOpen((v) => !v),
            onKeyDown: (event) => {
              if (!open && ["ArrowDown", "Enter", " "].includes(event.key)) {
                event.preventDefault();
                setOpen(true);
              }
            },
          })}
        >
          <span
            className={`d-inline-flex align-items-center justify-content-center rounded-2 flex-shrink-0 transition-all duration-200 ${
              open || selected ? "bg-primary-50 color-primary" : "bg-iron-100 text-iron-500"
            }`}
            style={{ width: "2rem", height: "2rem" }}
          >
            <GraduationCap size={16} />
          </span>
          <span className="d-flex flex-column flex-grow-1" style={{ minWidth: 0 }}>
            {isSchoolSemesterLoading && !selected ? (
              <span className="text-iron-500"><T>Loading semesters…</T></span>
            ) : buttonLabel ? (
              <span className="text-truncate">{buttonLabel(selected)}</span>
            ) : selected ? (
              <>
                <span className="fw-medium text-capitalize text-truncate">
                  {semesterTitle(selected)}
                </span>
                <span className="font-size-xs text-iron-500 text-capitalize text-truncate">
                  {semesterMeta(selected)}
                </span>
              </>
            ) : (
              <>
                <span className="fw-medium text-iron-700"><T>Select a semester</T></span>
                <span className="font-size-xs text-iron-500">
                  <T>Choose which semester's timetable to work on</T>
                </span>
              </>
            )}
          </span>
          <motion.span
            className={`d-inline-flex flex-shrink-0 ${open ? "color-primary" : "text-iron-500"}`}
            animate={{ rotate: open ? 180 : 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <ChevronDown size={16} />
          </motion.span>
        </motion.button>
        <FloatingPortal>
          <AnimatePresence>
            {open && (
              <motion.div
                ref={refs.setFloating}
                style={{
                  position: strategy,
                  top: y ?? 0,
                  left: x ?? 0,
                  zIndex: 9999,
                  minWidth: "unset",
                  width: refs.reference.current?.offsetWidth ?? "auto",
                }}
                className="semester-picker__menu bg-white p-2 rounded-4 border shadow-sm d-flex flex-column gap-2"
                {...getFloatingProps()}
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.16, ease: "easeOut" }}
              >
                <div>
                  <input
                    type="search"
                    className="rounded-3 form-control font-size-sm"
                    placeholder={tr("Search Semester")}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    autoFocus
                  />
                </div>

                <div
                  className="semester-dd-container d-flex flex-column gap-1"
                  style={{ maxHeight: "280px", overflowY: "auto" }}
                >
                  {isSchoolSemesterLoading ? (
                    <span className="font-size-sm"><T>Loading...</T></span>
                  ) : schoolSemesterError ? (
                    <span className="font-size-sm text-danger">
                      <T>Error loading semesters</T>
                    </span>
                  ) : filteredSemesters.length === 0 ? (
                    <span className="font-size-sm"><T>No semesters found</T></span>
                  ) : (
                    filteredSemesters.map((semester, index) => {
                      const lastItem = index === filteredSemesters.length - 1;
                      const isSelected = selected?.id === semester?.id;

                      return (
                        <Fragment key={semester?.id ?? index}>
                          <button
                            type="button"
                            className={`border-none font-size-sm w-100 rounded-3 px-2 py-1 transition-all duration-200 ${
                              isSelected ? "bg-primary-50" : "transparent-bg hover-bg-iron-50"
                            }`}
                            onClick={() => handleSelect(semester)}
                            role="option"
                            aria-selected={isSelected}
                          >
                            <div className="d-flex flex-row align-items-center justify-content-between w-100">
                              <div className="d-flex flex-column gap-1 align-items-start">
                                <span className="fw-semibold text-capitalize">
                                  {semester?.semester_name}{" "}
                                  {semester?.school_year}
                                </span>
                                <div className="d-flex flex-row align-items-center gap-1">
                                  <span>
                                    <Icon
                                      icon="mynaui:graduation-cap"
                                      width="16"
                                      height="16"
                                    />
                                  </span>
                                  <span>{semester?.specialty_name}</span>
                                  <span>
                                    <Icon
                                      icon="bi:dot"
                                      width="16"
                                      height="16"
                                    />
                                  </span>
                                  <span>{semester?.level_name}</span>
                                </div>
                              </div>

                              <div>
                                {isSelected && (
                                  <span className="color-primary">
                                    <Icon
                                      icon="iconamoon:check-bold"
                                      width="16"
                                      height="16"
                                    />
                                  </span>
                                )}
                              </div>
                            </div>
                          </button>

                          {!lastItem && <hr className="my-0 opacity-50" />}
                        </Fragment>
                      );
                    })
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </FloatingPortal>
      </div>
    </>
  );
}
