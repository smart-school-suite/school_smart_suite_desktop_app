import NumberFlow from "@number-flow/react";
import { useQueryClient } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { Fragment, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { Drawer } from "../components/drawer/Drawer";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import ConstraintSummary from "../components/Timetable/ConstraintSummary";
import RectangleSkeleton from "../components/SkeletonPageLoader/RectangularSkeleton";
import { SingleSpinner } from "../components/Spinners/Spinners";
import ToastWarning from "../components/Toast/ToastWarning";
import { buildGenerateRequest, configurationProblems } from "../utils/examTimetable/buildRequest";
import { settingsSnapshot } from "../utils/examTimetable/versionSettings";
import { versionSettingsKey } from "./useVersionSettings";
import { hasGeneratedTimetable, isGenerationStale, SCHEDULER_STATUS } from "../utils/semesterTimetable/schedulerStatus";
import { formatExamDate, useJointCourseReadiness } from "./constraints/fields";
import DiagnosticWrapper from "./DiagnosticWrapper";
import GenerationCautions from "./GenerationCautions";
import ExamSessionCard from "./ExamSessionCard";
import ExamSessionDetails from "./ExamSessionDetails";
import ExamTimetableStatusBar from "./ExamTimetableStatusBar";
import { examTimetableConstraintMap } from "./constraints/constraintMap";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import Button from "../components/Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import T, { tr } from "../i18n/T";
// `progress` is the latest realtime event for the selected version (or null).
// What is shown is decided by the version's scheduler_status alone.
function GridWrapper({ progress = null }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const { exam, timetableVersion } = useKindState((state) => state);
  const { isLoading: isVersionsLoading } = kind.queries.useVersions(exam?.id);
  const status = timetableVersion?.scheduler_status;

  const content = () => {
    if (!exam) {
      return (
        <StatusMessage
          image="./sss-maskot/timetable.png"
          title={tr("Ready To Generate {{value}} Timetable?", { value: kind.id === "exam" ? tr("An Exam") : tr("A Resit") })}
          description={kind.copy.selectOwner}
        />
      );
    }
    if (isVersionsLoading && !timetableVersion) return <GridSkeleton sections={2} />;
    if (hasGeneratedTimetable(timetableVersion)) return <TimetableGrid />;

    switch (status) {
      case SCHEDULER_STATUS.GENERATING:
        return <GenerationProgress version={timetableVersion} progress={progress} />;
      case SCHEDULER_STATUS.FAILED:
        return (
          <StatusMessage
            image="./sss-maskot/error.png"
            title={tr("{{Noun}} Timetable Generation Could Not Start", { Noun: kind.Noun })}
            description={kind.copy.setupFirst}
          >
            <ProblemActions />
          </StatusMessage>
        );
      case SCHEDULER_STATUS.ERROR:
        return (
          <StatusMessage
            image="./sss-maskot/error.png"
            title={tr("The {{Noun}} Timetable Is Not Complete", { Noun: kind.Noun })}
            description={tr("Some {{noun}}s could not be placed. Each problem comes with suggested solutions, checked by generating again.", { noun: kind.noun })}
          >
            <ProblemActions />
          </StatusMessage>
        );
      default:
        // "pending", or no version yet: generating creates one.
        return <ConfigurationSummary />;
    }
  };

  return (
    <div style={{ width: "75%", height: "100%" }} className="d-flex flex-column align-items-center px-2 gap-2">
      <div className="d-flex flex-row justify-content-center w-100">
        <kind.OwnerDropdown value={exam} onChange={(selected) => dispatch(kind.actions.setOwner(selected))} />
      </div>
      {/* What blocks generation, summarised at the top left; the details open in a drawer. */}
      {exam && (
        <div className="d-flex flex-row align-items-center w-100">
          <GenerationCautions />
        </div>
      )}
      {content()}
    </div>
  );
}
export default GridWrapper;

function ProblemActions() {
  return (
    <div className="d-flex flex-row align-items-center gap-2">
      <GenerateButton label={tr("Try Again")} variant="outline" />
      <DrawerTrigger title={tr("Problems & solutions")} size={DRAWER_SIZE.LG} drawerChildren={DiagnosticWrapper}>
        <Button><T>View and Fix Problems</T></Button>
      </DrawerTrigger>
    </div>
  );
}

function StatusMessage({ image, title, description, children }) {
  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center">
      <div className="d-flex flex-column align-items-center gap-2 text-center" style={{ maxWidth: "32rem" }}>
        <img src={image} alt="sss-timetable-maskot" style={{ height: "150px", width: "150px", objectFit: "contain" }} />
        <span className="fw-semibold font-size-sm">{title}</span>
        {description && <p className="text-muted font-size-sm mb-0">{description}</p>}
        {children}
      </div>
    </div>
  );
}

function GridSkeleton({ sections = 1 }) {
  return [...Array(sections)].map((_item, index) => (
    <div className="d-flex flex-column w-100 gap-2" key={index}>
      <RectangleSkeleton height="2dvh" width="25%" />
      <div className="d-flex flex-row align-items-center gap-2 flex-wrap">
        {[...Array(4)].map((_slot, slotIndex) => (
          <Fragment key={slotIndex}>
            <RectangleSkeleton height="18dvh" width="49%" />
          </Fragment>
        ))}
      </div>
    </div>
  ));
}

/** Starts generation for the selected version (or a new one) and selects the version the API returns. */
function useStartGeneration() {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const { exam, timetableVersion, constraints, defaults } = useKindState((state) => state);
  const { mutate, isPending } = kind.mutations.useGenerate();
  const queryClient = useQueryClient();
  const problems = configurationProblems(constraints);
  // Joint courses are placed at their joint exam time, so every one needs a time first.
  const readiness = useJointCourseReadiness();
  const unscheduled = kind.joint.needsTime ? readiness.unscheduled : [];
  const isSetupLoading = readiness.isLoading;
  const blockedReason = unscheduled.length
    ? tr("Set the exam time of {{courses}} on the {{page}} page first.", { courses: unscheduled.map((course) => course.course_title).join(", "), page: kind.joint.pageName })
    : null;

  const start = () => {
    if (isPending || !exam || isSetupLoading) return;
    if (blockedReason) {
      toast.custom(<ToastWarning title={tr("Joint Courses Need A Time")} description={blockedReason} />);
      return;
    }
    if (problems.length) {
      toast.custom(<ToastWarning title={tr("Check The Constraints")} description={problems[0].text} />);
      return;
    }
    // The settings are kept on the version as the ones it was generated with.
    mutate({ ...buildGenerateRequest(exam, timetableVersion, constraints, kind.ownerKey), settings: settingsSnapshot(constraints, defaults) }, {
      onSuccess: (response) => {
        const version = response?.data?.version;
        if (version) {
          queryClient.invalidateQueries({ queryKey: [versionSettingsKey(kind), version.id] });
          dispatch(kind.actions.setVersion(version));
        }
      },
    });
  };

  return { start, isPending, problems, unscheduled, blockedReason, isSetupLoading };
}

function GenerateButton({ label, variant = "primary" }) {
  const kind = useTimetableKind();
  label ??= tr("Generate {{Noun}} Timetable", { Noun: kind.Noun });
  const { start, isPending, blockedReason, isSetupLoading } = useStartGeneration();
  return (
    <Button
      variant={variant === "outline" ? "secondary" : "primary"}
      onClick={start}
      disabled={isPending || isSetupLoading || Boolean(blockedReason)}
      title={blockedReason ?? undefined}
    >
      {isPending ? tr("Starting...") : label}
    </Button>
  );
}

function useNow(intervalMs = 30000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

function GenerationProgress({ version, progress }) {
  const kind = useTimetableKind();
  const queryClient = useQueryClient();
  const now = useNow();

  if (isGenerationStale(version, progress?.receivedAt, now)) {
    return (
      <StatusMessage
        image="./sss-maskot/error.png"
        title={tr("This Is Taking Longer Than Expected")}
        description={tr("We haven't received an update for this {{noun}} timetable in a while. The generation may have stopped.", { noun: kind.noun })}
      >
        <div className="d-flex flex-row gap-2">
          <Button
            variant="secondary"
            onClick={() => queryClient.invalidateQueries({ queryKey: [kind.keys.versions] })}
          >
            <T>Check Again</T>
          </Button>
          <GenerateButton label={tr("Generate Again")} />
        </div>
      </StatusMessage>
    );
  }

  return (
    <>
      <div className="d-flex flex-column w-100 gap-2">
        <GridSkeleton />
      </div>
      <div className="d-flex flex-row w-100 justify-content-start gap-2 align-items-center">
        <SingleSpinner classColor={"text-iron-700"} />
        <div className="d-flex flex align-items-center gap-1">
          <span className="font-size-sm fw-bold">
            {progress?.isFinal ? tr("Finalizing {{noun}} timetable...", { noun: kind.noun }) : progress?.details || tr("Generating {{noun}} timetable...", { noun: kind.noun })}
          </span>
          <span className="font-size-sm fw-semibold">
            <NumberFlow value={progress?.percentage ?? 0} /> %
          </span>
        </div>
      </div>
    </>
  );
}

/** Before the first generation: what will be sent, and the button to generate. */
function ConfigurationSummary() {
  const kind = useTimetableKind();
  const { exam, constraints } = useKindState((state) => state);
  const { joint, scheduled } = useJointCourseReadiness();
  const op = constraints.operational_period;

  // The constraints these rows show, as the constraints list loads them, so a
  // row opens the same editor drawer as clicking it in the list.
  const { data: constraintList } = kind.queries.useConstraints();
  const [active, setActive] = useState(null);
  const constraintFor = (key) => {
    for (const category of constraintList?.data ?? []) {
      const found = category.constraints?.find((item) => item.key === key);
      if (found) return { ...found, category: category.category };
    }
    return null;
  };
  const editable = (key) => {
    const constraint = constraintFor(key);
    return constraint && examTimetableConstraintMap[key] ? () => setActive(constraint) : undefined;
  };
  const Editor = active ? examTimetableConstraintMap[active.key]?.component : null;

  const rows = [
    {
      label: kind.copy.period,
      value: exam?.start_date && exam?.end_date ? `${formatExamDate(exam.start_date?.slice(0, 10))} – ${formatExamDate(exam.end_date?.slice(0, 10))}` : kind.copy.periodMissing,
      hint: tr("Set on the exam itself"),
    },
    {
      label: tr("Exam hours"),
      value: `${op.start_time} – ${op.end_time}${op.date_exclusions.length ? ` · ${op.date_exclusions.length} date(s) excluded` : ""}`,
      onEdit: editable("operational_period"),
    },
    {
      label: tr("Exam length"),
      value: `${constraints.session_duration.duration} minutes${constraints.session_duration.course_exceptions.length ? ` · ${constraints.session_duration.course_exceptions.length} exception(s)` : ""}`,
      onEdit: editable("session_duration"),
    },
    {
      label: kind.joint.rowLabel,
      value: kind.joint.needsTime
        ? joint.length ? `${scheduled.length} of ${joint.length} time(s) set` : "None"
        : joint.length ? tr("{{count}} at another specialty's time", { count: joint.length }) : tr("None"),
      onEdit: editable("required_joint_course_periods"),
    },
  ];

  return (
    <div className="d-flex flex-grow-1 align-items-center justify-content-center w-100">
      <div className="d-flex flex-column align-items-center gap-3" style={{ width: "min(30rem, 100%)" }}>
        <div className="d-flex flex-column align-items-center gap-1 text-center">
          <span className="fw-semibold"><T>Ready to generate</T></span>
          <span className="font-size-sm text-iron-500">The {kind.noun} timetable will be generated with these settings. Click one to change it.</span>
        </div>
        <ConstraintSummary rows={rows} />
        <span className="font-size-xs text-iron-500 text-center">
          <T>The other constraints are in the list on the left. Nobody invigilates a course they teach.</T>
        </span>
        <GenerateButton />
      </div>
      <Drawer isOpen={Boolean(Editor)} onClose={() => setActive(null)} placement="right" size={DRAWER_SIZE.LG} title={active?.name} closeOnOutsideClick={false} showHeader={false}>
        {Editor && <Editor handleClose={() => setActive(null)} constraint={active} />}
      </Drawer>
    </div>
  );
}

function TimetableGrid() {
  const kind = useTimetableKind();
  const version = useKindState((state) => state.timetableVersion);
  const { data, isLoading } = kind.queries.useSlots(version?.id);
  const days = data?.data ?? [];
  const examCount = useMemo(() => days.reduce((sum, day) => sum + (day.slots?.length ?? 0), 0), [days]);
  // The exam whose details are open: its slot and date.
  const [session, setSession] = useState(null);

  return (
    <div className="d-flex flex-column w-100 gap-2 flex-grow-1 pb-2" style={{ minHeight: 0 }}>
      <div className="timetable-grid-container d-flex flex-column gap-4 flex-grow-1" style={{ minHeight: 0, maxHeight: "none" }}>
        {isLoading ? (
          <GridSkeleton sections={2} />
        ) : (
          days.map((day) => {
            const slots = day.slots ?? [];
            const jointCount = slots.filter((slot) => slot.slot_type === "joint").length;
            return (
              <div key={day.date} className="d-flex flex-column gap-2">
                <div className="d-flex flex-row align-items-baseline gap-2">
                  <span className="font-size-lg fw-bold">{formatExamDate(day.date, "EEEE d MMMM")}</span>
                  <span className="font-size-xs text-iron-500">
                    {day.start_time} – {day.end_time}
                  </span>
                  {jointCount > 0 && (
                    <span className="d-inline-flex align-items-center gap-1 font-size-xs text-primary-700">
                      <Users size={12} /> {jointCount} {kind.joint.gridBadge} {jointCount === 1 ? kind.noun : `${kind.noun}s`}
                    </span>
                  )}
                </div>
                {slots.length === 0 ? (
                  <span className="font-size-sm text-iron-400"><T>No exam on this date.</T></span>
                ) : (
                  <div className="d-flex flex-row align-items-stretch gap-2 flex-wrap">
                    {slots.map((slot) => (
                      <ExamSessionCard
                        key={`${slot.course_id}-${slot.start_time}`}
                        slot={slot}
                        onOpen={() => setSession({ slot, date: day.date })}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
      <ExamTimetableStatusBar examCount={examCount} />
      <Drawer isOpen={Boolean(session)} onClose={() => setSession(null)} placement="right" title={tr("{{Noun}} Details", { Noun: kind.Noun })}>
        {session && <ExamSessionDetails drawerData={session} handleClose={() => setSession(null)} />}
      </Drawer>
    </div>
  );
}
