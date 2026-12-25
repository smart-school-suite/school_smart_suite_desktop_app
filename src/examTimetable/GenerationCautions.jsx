import { ArrowUpRight, OctagonX, ShieldAlert, ShieldCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import DrawerTrigger from "../components/drawer/DrawerTrigger";
import Button from "../components/Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import { configurationProblems } from "../utils/examTimetable/buildRequest";
import { useJointCourseReadiness } from "./constraints/fields";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import T, { tr } from "../i18n/T";

/**
 * What stops the timetable from being generated: joint courses with no joint time yet, and constraints
 * that don't make sense. Both block generation, so both are blocking.
 */
export function useGenerationCautions() {
  const kind = useTimetableKind();
  const { constraints } = useKindState((state) => state);
  const readiness = useJointCourseReadiness();
  const unscheduled = kind.joint.needsTime ? readiness.unscheduled : [];

  const joint = unscheduled.map((course) => ({
    key: `joint-${course.course_id ?? course.course_title}`,
    title: tr("No joint time yet"),
    affects: course.course_title,
    explanation: tr("Shared with other specialties, so it is placed at the time set on the {{pageName}} page. It has none yet.", { pageName: kind.joint.pageName }),
    impact: tr("The {{noun}} timetable can't be generated until it has one.", { noun: kind.noun }),
    link: { label: `Open ${kind.joint.pageName}`, path: kind.joint.path },
  }));

  const constraintProblems = configurationProblems(constraints).map((problem, index) => ({
    key: `constraint-${problem.key}-${index}`,
    title: tr("Constraint needs a fix"),
    affects: problem.text,
    explanation: null,
    impact: tr("The {{noun}} timetable can't be generated until it is fixed.", { noun: kind.noun }),
    action: tr("Open it in the constraints list on the left."),
  }));

  return { cautions: [...joint, ...constraintProblems], isLoading: readiness.isLoading };
}

function CautionsDrawer({ handleClose, drawerData }) {
  const { cautions } = drawerData;
  const navigate = useNavigate();

  return (
    <>
      <div className="drawer-content ps-2 pt-2 font-size-sm">
        <div className="d-flex flex-column gap-1">
          <span className="font-size-xs fw-semibold text-uppercase text-red-500" style={{ letterSpacing: "0.04em" }}>
            Blocking · {cautions.length}
          </span>
          <ul className="list-unstyled m-0">
            {cautions.map((caution, index) => (
              <li key={caution.key} className={`d-flex flex-row align-items-start gap-2 py-2 ${index === cautions.length - 1 ? "" : "border-bottom"}`}>
                <OctagonX size={16} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0 text-red-500" style={{ marginTop: 2 }} />
                <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
                  <div className="d-flex flex-column">
                    <span className="fw-semibold">{caution.title}</span>
                    <span className="font-size-xs fw-medium">{caution.affects}</span>
                  </div>
                  {caution.explanation && <span className="font-size-xs text-iron-500">{caution.explanation}</span>}
                  <span className="font-size-xs text-iron-500">{caution.impact}</span>
                  {caution.action && <span className="font-size-xs text-iron-500">{caution.action}</span>}
                  {caution.link && (
                    <div>
                      <Button
                        variant="link"
                        size="sm"
                        iconRight={ArrowUpRight}
                        onClick={() => {
                          handleClose?.();
                          navigate(caution.link.path);
                        }}
                      >
                        {caution.link.label}
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="drawer-footer font-size-sm">
        <div className="d-flex flex-row align-items-center justify-content-end w-100 p-2 border-top">
          <Button variant="ghost" onClick={() => handleClose?.()}>
            <T>Close</T>
          </Button>
        </div>
      </div>
    </>
  );
}

const itemClass = "d-inline-flex flex-row align-items-center gap-2 px-2 py-1 rounded-3 font-size-sm";

/** "Scheduling cautions · 2" at the top left of the workspace; the whole item opens the details. */
export default function GenerationCautions() {
  const { cautions, isLoading } = useGenerationCautions();
  if (isLoading) return null;

  if (!cautions.length) {
    return (
      <span className={itemClass}>
        <ShieldCheck size={16} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0 text-iron-500" />
        <span className="fw-medium text-nowrap text-iron-900"><T>Scheduling cautions</T></span>
        <span className="text-nowrap text-iron-500">· None</span>
      </span>
    );
  }

  return (
    <DrawerTrigger drawerChildren={CautionsDrawer} drawerData={{ cautions }} title={tr("Scheduling cautions")} size={DRAWER_SIZE.MD}>
      <button type="button" className={`${itemClass} border-0 transparent-bg hover-bg-iron-100 pointer-cursor`} aria-haspopup="dialog" title={tr("View what blocks generation")}>
        <ShieldAlert size={16} strokeWidth={1.75} aria-hidden="true" className="flex-shrink-0 text-old-lace-700" />
        <span className="fw-medium text-nowrap text-old-lace-700"><T>Scheduling cautions</T></span>
        <span className="text-nowrap text-old-lace-700">· {cautions.length}</span>
      </button>
    </DrawerTrigger>
  );
}
