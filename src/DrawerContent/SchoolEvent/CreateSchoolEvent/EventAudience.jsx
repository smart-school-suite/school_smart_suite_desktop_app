import HorizontalDashedLine from "../../../components/DashedLine/HorizonetalDashedLine";
import { School, GraduationCap, Users, ShieldCheck } from "lucide-react";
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
import {
  AudienceCard,
  tokens,
} from "../../Announcement/CreateAnnouncement/AnnouncementAudience";
import FormErrorBanner from "../../../components/errors/FormErrorBanner";
import { useFormError } from "../../../hooks/form/useFormError";
import { EventWizardHeader } from "../../../ModalContent/Events/CreateEvent";
import Button from "../../../components/Buttons/Button";
import T, { tr } from "../../../i18n/T";
import { translateServer } from "../../../i18n/serverText";
const selectEventTargeting = (state) =>
  state.schoolEvent.createEvent.audience.targeting;

const audiences = [
  {
    key: "school_wide",
    icon: School,
    get title() { return tr("School-wide"); },
    get description() { return tr("Everyone in this school — students, teachers, and administrators — will be invited to this event."); },
    countLabel: "invitees",
    footer: { type: "info", get label() { return tr("Invites everyone — no targeting needed"); } },
  },
  {
    key: "students",
    icon: GraduationCap,
    get title() { return tr("Students"); },
    get description() { return tr("Invite students across your academic structure. Target by department, specialty, level, or individual students."); },
    countLabel: "students",
    footer: { type: "action", get label() { return tr("Configure targeting"); } },
  },
  {
    key: "teachers",
    icon: Users,
    get title() { return tr("Teachers"); },
    get description() { return tr("Invite teaching staff. Target by department, specialty, level or select individual teachers."); },
    countLabel: "teachers",
    footer: { type: "action", get label() { return tr("Configure targeting"); } },
  },
  {
    key: "schoolAdmins",
    icon: ShieldCheck,
    get title() { return tr("Administrators"); },
    get description() { return tr("Invite school administrators responsible for managing and coordinating school operations."); },
    countLabel: "administrators",
    footer: { type: "action", get label() { return tr("Select administrators"); } },
  },
];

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
  currentStep,
  nextStep,
  previousStep,
  fullStep,
  images,
  imageOrder,
}) {
  const dispatch = useDispatch();
  const moduleState = useSelector(
    (state) => state.schoolEvent.createEvent.audience,
  );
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
    return (
      <>
        <EventWizardHeader
          handleClose={handleClose}
          images={images}
          imageOrder={imageOrder}
        />
        <div className="d-flex flex-column px-2 pt-2 font-size-sm">
          <span className="fw-medium"><T>Invitee Targeting</T></span>
          <p className="text-iron-400">
            <T>Choose exactly who in this group is invited to the event.</T>
          </p>
        </div>
        <div
          className="drawer-content"
          style={{ background: "#f9f9f9", paddingBottom: "10rem" }}
        >
          <TargetComponent
            selectTargeting={selectEventTargeting}
            setTargetIndividuals={setTargetIndividuals}
            setTargetSelection={setTargetSelection}
          />
        </div>
        <div className="drawer-footer font-size-sm ">
          <div className="d-flex flex-column w-100">
            <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
            <div className="d-flex flex-row align-items-center justify-content-between p-3">
              <Button variant="ghost" onClick={() => dispatch(resetTargetingContext())}>
                <span><T>Back To Invitees</T></span>
              </Button>
            </div>
          </div>
        </div>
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
      <div className="d-flex flex-row align-items-center justify-content-between font-size-sm px-2 pt-2">
        <div className="d-flex flex-column">
          <span className="fw-medium"><T>Event Invitees</T></span>
          <p className="text-iron-400">
            <T>Choose the groups of people invited to this event.</T>
          </p>
        </div>
        <div className="d-flex flex-row align-items-center gap-1 fw-semibold text-capitalize">
          <span>step</span>
          <span>{currentStep}</span>
          <span>of</span>
          <span>{fullStep}</span>
          <span><T>Completed</T></span>
        </div>
      </div>
      <div className="drawer-content font-size-sm">
        <FormErrorBanner
          ref={errorBannerRef}
          error={formError}
          onDismiss={clearFormError}
          className="mx-2 mb-2"
        />
        <div
          style={{
            background: tokens.surface,
            display: "flex",
            justifyContent: "center",
            paddingBottom: "24px",
          }}
          className="px-2 pt-3"
        >
          <div
            role="group"
            aria-label={tr("Select Event Invitees")}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              width: "100%",
            }}
          >
            {isSummaryLoading ? (
              [...Array(4)].map((_, index) => (
                <RectangleSkeleton height="16dvh" width="100%" key={index} />
              ))
            ) : summaryError ? (
              <NotFoundError
                title={translateServer(summaryError?.response?.data?.errors?.title)}
                description={translateServer(summaryError?.response?.data?.errors?.description)}
              ></NotFoundError>
            ) : (
              audiences.map((a) => (
                <AudienceCard
                  key={a.key}
                  cardKey={a.key}
                  icon={a.icon}
                  title={a.title}
                  description={a.description}
                  count={summary?.data?.[a.key] ?? 0}
                  countLabel={a.countLabel}
                  footer={a.footer}
                  selected={moduleState?.types?.includes(a.key)}
                  onSelect={() =>
                    dispatch(setAudienceType({ audienceType: a.key }))
                  }
                  onConfigure={(cardKey) =>
                    dispatch(setTargetingContext({ targetContext: cardKey }))
                  }
                />
              ))
            )}
          </div>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-column w-100">
          <HorizontalDashedLine dashed={false} color="#ccc" thickness={0.5} />
          <div className="d-flex flex-row align-items-center justify-content-between p-2">
            <Button variant="ghost" onClick={() => previousStep()}>
              <span><T>Back To Images</T></span>
            </Button>
            <Button onClick={() => handleNext()}>
              <T>Next</T>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

export default EventAudience;
