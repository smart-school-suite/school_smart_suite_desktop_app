import { Icon } from "@iconify/react";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  EmptyState,
  Section,
  WizardFooter,
  WizardStep,
} from "../../../../components/SemesterTimetable/ConstraintWizard/WizardPrimitives";
import { useJointCourseDraft } from "../../../../hooks/jointCourseTimetable/useJointCourseDraft";
import { useSlotChecks } from "../../../../hooks/jointCourseTimetable/useSlotChecks";
import { useSlotRecommendations } from "../../../../hooks/jointCourseTimetable/useSlotRecommendations";
import { useTimetablePeriodDuration } from "../../../../hooks/jointCourseTimetable/useTimetablePeriodDuration";
import { setFocusSlot } from "../../../../Slices/jointCourse/jointCourseTimetableSlice";
import { slotsForDay } from "../../../../utils/jointCourseTimetable/slotDraft";
import {
  MAX_SLOTS_PER_COURSE,
  SLOT_STATUS,
  blocksSave,
} from "../../../../utils/jointCourseTimetable/slotValidation";
import { sortDays } from "../../../../utils/semesterTimetable/timeUtils";
import DaySlotSection from "../components/DaySlotSection";
import TimetablePreview from "../components/TimetablePreview";
import Button from "../../../../components/Buttons/Button";
import T, { tr } from "../../../../i18n/T";
const APP_SETTINGS_PATH = "/settings/app-settings";

const scrollToSlot = (slotId) =>
  document
    .getElementById(`jcs-slot-${slotId}`)
    ?.scrollIntoView({ behavior: "smooth", block: "center" });

function ConfigureTimetableSlots({ nextStep, previousStep, drawerData }) {
  const dispatch = useDispatch();
  const { courseId, draft, days, slots, teacher } = useJointCourseDraft(drawerData.course);
  const period = useTimetablePeriodDuration();
  const { bySlot: checks } = useSlotChecks({
    courseId,
    teacherId: teacher?.id,
    slots,
    periodMinutes: period.minutes,
  });
  const recommendations = useSlotRecommendations({
    courseId,
    teacher,
    periodMinutes: period.minutes,
    slots,
  });

  // Coming from "Edit" on the review step.
  useEffect(() => {
    if (!draft?.focusSlotId) return;
    const id = draft.focusSlotId;
    requestAnimationFrame(() => scrollToSlot(id));
    dispatch(setFocusSlot({ courseId, slotId: null }));
  }, [draft?.focusSlotId, courseId, dispatch]);

  const ordered = sortDays(days);
  const statuses = slots.map((slot) => checks[slot.id]?.status);
  const ready = statuses.filter((status) => status === SLOT_STATUS.READY).length;
  const blocking = statuses.filter(blocksSave).length;
  const needsHelp = slots.filter((slot) => checks[slot.id]?.status !== SLOT_STATUS.READY);

  return (
    <WizardStep
      title={tr("Set each slot's time and hall")}
      description={tr("Enter times and choose halls yourself, or ask for a suggestion. Suggestions are never applied until you accept them, and you can change any value afterwards.")}
      footer={
        <WizardFooter
          onBack={previousStep}
          onNext={nextStep}
          nextLabel={tr("Review")}
          nextDisabled={slots.length === 0}
          hint={tr("Add at least one slot")}
        />
      }
    >
      {slots.length === 0 ? (
        <EmptyState
          title={tr("No slots to configure")}
          text={tr("Go back and set how many slots each day needs.")}
        />
      ) : (
        <>
          <div className="jcs-context">
            <PeriodDuration period={period} />
            <span className="jcs-context__item">
              <Icon icon="lucide:user-round" width={14} height={14} />
              {teacher?.name ?? tr("No lecturer")}
            </span>
            <span className="jcs-context__item">
              <Icon icon="lucide:circle-check" width={14} height={14} />
              {ready} of {slots.length} ready
            </span>
          </div>

          <div className="jcs-bulk">
            <div className="d-flex flex-column">
              <span className="fw-medium"><T>Need help choosing?</T></span>
              <span className="jcs-field-hint">
                {needsHelp.length
                  ? tr("Get a suggestion for the {{needsHelpCount}} slot{{value}} that aren't ready. Each one avoids the others.", { needsHelpCount: needsHelp.length, value: needsHelp.length === 1 ? "" : tr("s") })
                  : tr("Every slot is ready. You can still ask for a suggestion on any slot.")}
              </span>
            </div>
            <div className="d-flex flex-row align-items-center gap-2 flex-shrink-0">
              {recommendations.readyCount > 1 && (
                <Button variant="secondary" size="sm" onClick={recommendations.acceptAll}>
                  Use all {recommendations.readyCount} suggestions
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                disabled={needsHelp.length === 0 || recommendations.isFindingAll}
                onClick={() => recommendations.findAll(needsHelp)}
              >
                <Icon
                  icon={recommendations.isFindingAll ? "lucide:loader-circle" : "lucide:sparkles"}
                  width={14}
                  height={14}
                  className={recommendations.isFindingAll ? "ctl-spin" : undefined}
                />
                <span>
                  {recommendations.isFindingAll ? tr("Finding slots…") : tr("Find all available slots")}
                </span>
              </Button>
            </div>
          </div>

          <Section label={tr("Week at a glance")} hint={tr("Click a block to jump to its slot")}>
            <TimetablePreview
              days={ordered}
              slots={slots}
              checks={checks}
              onSelect={scrollToSlot}
            />
          </Section>

          {ordered.map((day) => (
            <DaySlotSection
              key={day}
              courseId={courseId}
              teacherId={teacher?.id}
              day={day}
              slots={slotsForDay(slots, day)}
              checks={checks}
              periodMinutes={period.minutes}
              recommendations={recommendations}
              canAdd={slots.length < MAX_SLOTS_PER_COURSE}
            />
          ))}

          {blocking > 0 && (
            <p className="jcs-field-hint text-center mb-0">
              {blocking} slot{blocking === 1 ? " needs" : "s need"} attention before saving. You can
              still review them.
            </p>
          )}
        </>
      )}
    </WizardStep>
  );
}

/** Period length shown in context, read from App Configuration. */
function PeriodDuration({ period }) {
  if (period.isLoading) {
    return <span className="jcs-context__item"><T>Loading period duration…</T></span>;
  }
  if (!period.minutes) {
    return (
      <span className="jcs-context__item jcs-context__item--warn">
        <Icon icon="lucide:triangle-alert" width={14} height={14} />
        {period.error ? tr("Couldn't load the period duration.") : tr("No period duration set.")}
        <Link to={APP_SETTINGS_PATH} className="jcs-link">
          <T>App Configuration</T>
        </Link>
      </span>
    );
  }
  return (
    <span className="jcs-context__item" title={tr("Source: App Configuration · Timetable Settings")}>
      <Icon icon="lucide:timer" width={14} height={14} />
      Period: {period.minutes} min
      <span className="jcs-context__source"><T>App Configuration</T></span>
    </span>
  );
}

export default ConfigureTimetableSlots;
