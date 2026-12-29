import { Check, ChevronRight, GraduationCap, School, ShieldCheck, Users } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import {
  setAudienceType,
  setTargetingContext,
  resetTargetingContext,
  setTargetIndividuals,
  setTargetSelection,
} from "../../../Slices/schoolEvent/schoolEventSlice";
import { ANNOUNCEMENT_TARGET_MAP } from "../../../utils/maps/announcement/announcementTargetMap";
import { useGetAudienceSummary } from "../../../hooks/Audience/useGetAudienceSummary";
import { NotFoundError } from "../../../components/errors/Error";
import RectangleSkeleton from "../../../components/SkeletonPageLoader/RectangularSkeleton";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import { EventWizardHeader } from "../../../ModalContent/Events/CreateEvent";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
import { EventStepFooter, EventStepIntro } from "./EventWizardSteps";
const selectEventTargeting = (state) =>
  state.schoolEvent.createEvent.audience.targeting;

export const EVENT_AUDIENCES = [
  {
    key: "school_wide",
    icon: School,
    get title() { return tr("Whole school"); },
    get description() { return tr("Every student, teacher and administrator."); },
    count: (n) => (n === 1 ? tr("1 person") : tr("{{count}} people", { count: n })),
  },
  {
    key: "students",
    icon: GraduationCap,
    get title() { return tr("Students"); },
    get description() { return tr("By department, specialty, level or by name."); },
    count: (n) => (n === 1 ? tr("1 student") : tr("{{count}} students", { count: n })),
  },
  {
    key: "teachers",
    icon: Users,
    get title() { return tr("Teachers"); },
    get description() { return tr("By department, specialty, level or by name."); },
    count: (n) => (n === 1 ? tr("1 teacher") : tr("{{count}} teachers", { count: n })),
  },
  {
    key: "schoolAdmins",
    icon: ShieldCheck,
    get title() { return tr("Administrators"); },
    get description() { return tr("Pick the administrators by name."); },
    count: (n) => (n === 1 ? tr("1 administrator") : tr("{{count}} administrators", { count: n })),
  },
];

const plural = (n, one, many) => (n === 1 ? tr(one) : tr(many, { count: n }));

/** What has been picked for a group: "2 departments · 1 level", or null. */
export function targetSummary(key, targeting) {
  const group = key === "schoolAdmins" ? targeting?.administrators : targeting?.[key];
  if (!group) return null;
  const criteria = group.criteria ?? {};
  const parts = [
    criteria.departmentIds?.length && plural(criteria.departmentIds.length, "1 department", "{{count}} departments"),
    criteria.specialtyIds?.length && plural(criteria.specialtyIds.length, "1 specialty", "{{count}} specialties"),
    criteria.levelIds?.length && plural(criteria.levelIds.length, "1 level", "{{count}} levels"),
    group.individualIds?.length && plural(group.individualIds.length, "1 person by name", "{{count}} people by name"),
  ].filter(Boolean);
  return parts.length ? parts.join(" · ") : null;
}

/**
 * One group of invitees: tick it, then say who in it is invited. A ticked
 * group that is not set up yet says so, since the event cannot be published.
 */
function AudienceOption({ option, count, selected, summary, onToggle, onConfigure }) {
  const Icon = option.icon;
  const configurable = option.key !== "school_wide";
  return (
    <div
      role="checkbox"
      aria-checked={selected}
      tabIndex={0}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      // Bootstrap's .border is !important, so a picked option sets its own border.
      className={`rounded-3 d-flex flex-column ${selected ? "bg-primary-50" : "border"}`}
      style={{
        cursor: "pointer",
        border: selected ? "1px solid var(--primary-color-500)" : undefined,
        transition: "background-color 140ms ease, border-color 140ms ease",
      }}
    >
      <div className="d-flex flex-row align-items-center gap-2 p-2">
        <span
          className={`d-grid rounded-2 border flex-shrink-0 ${selected ? "bg-primary-500 border-primary-500 text-white" : ""}`}
          style={{ width: "1rem", height: "1rem", placeItems: "center" }}
          aria-hidden="true"
        >
          {selected && <Check size={11} strokeWidth={3} />}
        </span>
        <span
          className="d-grid rounded-3 bg-primary-100 text-primary-600 flex-shrink-0"
          style={{ width: "2rem", height: "2rem", placeItems: "center" }}
          aria-hidden="true"
        >
          <Icon size={15} strokeWidth={1.75} />
        </span>
        <div className="d-flex flex-column overflow-hidden flex-grow-1">
          <span className="fw-semibold">{option.title}</span>
          <span className="font-size-xs text-iron-500 text-truncate">{option.description}</span>
        </div>
        <span className="font-size-xs text-iron-500 flex-shrink-0">{option.count(count)}</span>
      </div>
      {selected && configurable && (
        <div
          className="d-flex flex-row align-items-center justify-content-between gap-2 px-2 py-1"
          style={{ borderTop: "1px solid var(--primary-color-200)" }}
        >
          {summary ? (
            <span className="font-size-xs text-iron-600 text-truncate">{summary}</span>
          ) : (
            <span className="font-size-xs text-warning-emphasis"><T>Choose who in this group is invited</T></span>
          )}
          <Button
            variant="link"
            className="flex-shrink-0"
            onClick={(e) => {
              e.stopPropagation();
              onConfigure();
            }}
          >
            {summary ? tr("Change") : tr("Set up")}
            <ChevronRight size={13} strokeWidth={1.75} />
          </Button>
        </div>
      )}
    </div>
  );
}

// Returns an error for the first selected audience that has no target configured.
export function validateEventAudience(audience) {
  if (!audience?.types?.length) {
    return {
      title: tr("Invitees Required"),
      message:
        tr("Select at least one group of invitees (or make the event school-wide) before continuing."),
    };
  }
  if (audience.types.includes("school_wide")) return null;

  const { students, teachers, administrators } = audience.targeting;
  const noCriteria = (group) =>
    group.individualIds.length === 0 &&
    Object.values(group.criteria).every((g) => g.length === 0);

  if (audience.types.includes("students") && noCriteria(students)) {
    return {
      title: tr("Student Invitees Not Configured"),
      message:
        tr("Configure which students are invited before continuing."),
    };
  }
  if (audience.types.includes("teachers") && noCriteria(teachers)) {
    return {
      title: tr("Teacher Invitees Not Configured"),
      message:
        tr("Configure which teachers are invited before continuing."),
    };
  }
  if (
    audience.types.includes("schoolAdmins") &&
    administrators.individualIds.length === 0
  ) {
    return {
      title: tr("Administrator Invitees Not Configured"),
      message:
        tr("Select the administrators who are invited before continuing."),
    };
  }
  return null;
}

function EventAudience({
  handleClose,
  nextStep,
  previousStep,
  images,
  imageOrder,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector(
    (state) => state.schoolEvent.createEvent.audience,
  );
  const targeting = useSelector(selectEventTargeting);
  const { formError, errorBannerRef, setClientError, clearFormError } =
    useFormError();
  const {
    data: summary,
    isLoading: isSummaryLoading,
    error: summaryError,
  } = useGetAudienceSummary();
  const TargetComponent =
    ANNOUNCEMENT_TARGET_MAP[moduleState?.targetingContext]?.component;

  const handleNext = () => {
    clearFormError();
    const error = validateEventAudience(moduleState);
    if (error) {
      setClientError(error.title, error.message);
      return;
    }
    nextStep();
  };

  if (TargetComponent) {
    const groupTitle = EVENT_AUDIENCES.find((a) => a.key === moduleState?.targetingContext)?.title;
    return (
      <>
        <EventWizardHeader
          handleClose={handleClose}
          images={images}
          imageOrder={imageOrder}
        />
        <EventStepIntro
          title={tr("Which {{group}}?", { group: String(groupTitle ?? "").toLowerCase() })}
          description={tr("Choose exactly who in this group is invited.")}
        />
        <div className="drawer-content font-size-sm">
          <TargetComponent
            selectTargeting={selectEventTargeting}
            setTargetIndividuals={setTargetIndividuals}
            setTargetSelection={setTargetSelection}
          />
        </div>
        <EventStepFooter
          start={<Button variant="ghost" onClick={() => dispatch(resetTargetingContext())}><T>Back</T></Button>}
          end={<Button onClick={() => dispatch(resetTargetingContext())}><T>Done</T></Button>}
        />
      </>
    );
  }

  return (
    <>
      <EventWizardHeader
        handleClose={handleClose}
        images={images}
        imageOrder={imageOrder}
      />
      <EventStepIntro
        title={tr("Who is invited?")}
        description={tr("Invitees see the event in their app and are notified when it is published.")}
      />
      <div className="drawer-content px-2 pt-2 font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mb-2"
        />
        <div role="group" aria-label={tr("Select Event Invitees")} className="d-flex flex-column gap-2">
          {isSummaryLoading ? (
            [...Array(4)].map((_, index) => (
              <RectangleSkeleton height="3.5rem" width="100%" key={index} />
            ))
          ) : summaryError ? (
            <NotFoundError
              title={translateServer(summaryError?.response?.data?.errors?.title)}
              description={translateServer(summaryError?.response?.data?.errors?.description)}
            />
          ) : (
            EVENT_AUDIENCES.map((option) => (
              <AudienceOption
                key={option.key}
                option={option}
                count={summary?.data?.[option.key] ?? 0}
                selected={Boolean(moduleState?.types?.includes(option.key))}
                summary={targetSummary(option.key, targeting)}
                onToggle={() => {
                  clearFormError();
                  dispatch(setAudienceType({ audienceType: option.key }));
                }}
                onConfigure={() => dispatch(setTargetingContext({ targetContext: option.key }))}
              />
            ))
          )}
        </div>
      </div>
      <EventStepFooter
        start={<Button variant="ghost" onClick={() => previousStep()}><T>Back</T></Button>}
        end={<Button onClick={() => handleNext()}><T>Next</T></Button>}
      />
    </>
  );
}

export default EventAudience;
