import { Badge, BADGE_VARIANT } from "@/components/Renderer/badges";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  LayoutGrid,
} from "lucide-react";
import { useState } from "react";
import { useSelector } from "react-redux";
import SemesterTimetableError from "../../DrawerContent/SemesterTimetable/Error/SemesterTimetableError";
import { useGetActiveTimetable } from "../../hooks/semesterTimetable/useGetActiveTimetable";
import { useGetSemesterTimetableSolutions } from "../../hooks/semesterTimetable/useGetSemesterTimetableSolutions";
import ActivateTimetableVersion from "../../ModalContent/SemesterTimetable/ActivateTimetableVersion";
import { SCHEDULER_STATUS } from "../../utils/semesterTimetable/schedulerStatus";
import DrawerTrigger from "../drawer/DrawerTrigger";
import CustomModal from "../Modals/Modal";
import Button from "../Buttons/Button";
import { DRAWER_SIZE } from "@/constants/ui";
import T, { tr } from "../../i18n/T";
/**
 * Pinned under a generated timetable: what state the version is in, whether
 * it is the active timetable for the semester, and how to activate it.
 */
function TimetableStatusBar({ slotCount }) {
  const { schoolSemester, timetableVersion: version } = useSelector(
    (state) => state.semesterTimetable,
  );
  const [showActivate, setShowActivate] = useState(false);
  const isPartial = version?.scheduler_status === SCHEDULER_STATUS.PARTIAL;

  const { data: activeData, isLoading: isActiveLoading } = useGetActiveTimetable(schoolSemester?.id);
  // Only partial versions need the unmet-request count; shares the drawer's cache.
  const { data: solutions } = useGetSemesterTimetableSolutions(isPartial ? version?.id : null);

  const active = activeData?.data;
  const activeVersion = active?.active_version;
  const isActive = !!activeVersion && activeVersion.id === version?.id;
  const semesterEnded = active && active.semester_still_running === false;
  const warnings = solutions?.data?.summary?.warning_count;

  const activation = (() => {
    if (isActiveLoading) return { variant: BADGE_VARIANT.NEUTRAL, icon: "lucide:circle-dot", text: tr("Checking activation…") };
    if (isActive) return { variant: BADGE_VARIANT.SUCCESS, icon: "lucide:calendar-check", text: tr("Active timetable") };
    if (semesterEnded) return { variant: BADGE_VARIANT.NEUTRAL, icon: "lucide:calendar-x", text: tr("Semester has ended") };
    if (activeVersion) return { variant: BADGE_VARIANT.NEUTRAL, icon: "lucide:circle-dot", text: tr("Not active · {{label}} is active", { label: activeVersion.label }) };
    return { variant: BADGE_VARIANT.WARNING, icon: "lucide:circle-dot", text: tr("Not active · no timetable is active yet") };
  })();

  const hint = isActive
    ? tr("{{label}} is the timetable students and teachers see.", { label: version?.label })
    : semesterEnded
      ? tr("Timetables for an ended semester can no longer be activated.")
      : activeVersion
        ? tr("Activate {{label}} to replace {{active}} as the published timetable.", { label: version?.label, active: activeVersion.label })
        : tr("Activate {{label}} to publish it to students and teachers.", { label: version?.label });

  return (
    <div className="d-flex flex-row align-items-center justify-content-between gap-3 border rounded-3 bg-white px-3 py-2 font-size-sm w-100 flex-shrink-0">
      <div className="d-flex flex-column gap-1" style={{ minWidth: 0 }}>
        <div className="d-flex align-items-center flex-wrap gap-2">
          <span className="fw-semibold">{version?.label}</span>
          {isPartial ? (
            <Badge variant={BADGE_VARIANT.WARNING} icon="lucide:circle-alert">
              {warnings != null ? tr("{{warnings}} {{value}} not honoured", { warnings, value: warnings === 1 ? tr("request") : tr("requests") }) : tr("Some requests not honoured")}
            </Badge>
          ) : (
            <Badge variant={BADGE_VARIANT.SUCCESS} icon="lucide:circle-check-big"><T>All rules respected</T></Badge>
          )}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activation.text}
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -3 }}
              transition={{ duration: 0.15 }}
            >
              <Badge variant={activation.variant} icon={activation.icon}>{activation.text}</Badge>
            </motion.span>
          </AnimatePresence>
          {slotCount > 0 && (
            <span className="d-inline-flex align-items-center gap-1 font-size-xs text-iron-500">
              <LayoutGrid size={12} /> {slotCount} {slotCount === 1 ? "lesson" : "lessons"}
            </span>
          )}
        </div>
        <span className="font-size-xs text-iron-500 text-truncate">{hint}</span>
      </div>

      <div className="d-flex align-items-center gap-2 flex-shrink-0">
        {isPartial && (
          <DrawerTrigger title={tr("Timetable review")} size={DRAWER_SIZE.LG} drawerChildren={SemesterTimetableError}>
            <Button variant="secondary" size="sm" className="text-nowrap">
              <T>Review requests</T>
            </Button>
          </DrawerTrigger>
        )}
        {!isActive && !semesterEnded && (
          <Button
            size="sm"
            className="text-nowrap"
            disabled={isActiveLoading}
            onClick={() => setShowActivate(true)}
          >
            <CalendarCheck size={14} />
            {activeVersion ? tr("Activate & replace") : tr("Activate version")}
          </Button>
        )}
      </div>

      <CustomModal show={showActivate} handleClose={() => setShowActivate(false)} centered>
        {showActivate && (
          <ActivateTimetableVersion rowData={{ version }} handleClose={() => setShowActivate(false)} />
        )}
      </CustomModal>
    </div>
  );
}

export default TimetableStatusBar;
