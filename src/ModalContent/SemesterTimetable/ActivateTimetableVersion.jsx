import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CalendarCheck,
  CircleAlert,
  CircleCheckBig,
  CircleX,
  Clock,
  User,
  Users,
} from "lucide-react";
import FormErrorBanner from "../../components/errors/FormErrorBanner";
import RectangleSkeleton from "../../components/SkeletonPageLoader/RectangularSkeleton";
import { useFormError } from "../../hooks/form/useFormError";
import { useActivateSemesterTimetable } from "../../hooks/semesterTimetable/useActivateVersion";
import { useGetActivationCheck } from "../../hooks/semesterTimetable/useGetActivationCheck";
import { parseServerError } from "../../utils/functions";
import Button from "../../components/Buttons/Button";
import T, { tr } from "../../i18n/T";
const CLASH = {
  teacher: { icon: User, get label() { return tr("Teacher clash"); } },
  hall: { icon: Building2, get label() { return tr("Hall clash"); } },
  students: { icon: Users, get label() { return tr("Student clash"); } },
};
const AGAINST = {
  get this_timetable() { return tr("Within this timetable"); },
  get active_timetable() { return tr("With another active timetable"); },
  get joint_course() { return tr("With a joint course"); },
  get other_branch() { return tr("With the teacher's lessons in another branch"); },
};

/**
 * Confirms activation of a semester timetable version.
 * Runs GET .../activation-check first so the user sees what will be replaced
 * and any clashes before POST .../activate.
 */
function ActivateTimetableVersion({ handleClose, rowData }) {
  const version = rowData?.version;
  const check = useGetActivationCheck(version?.id);
  const activate = useActivateSemesterTimetable();
  const { formError, errorBannerRef, handleServerError, clearFormError } =
    useFormError(tr("Failed To Activate Timetable"));

  const result = check.data?.data;
  // A refused activation returns the up-to-date conflicts in errors.conflicts.
  const conflicts =
    activate.error?.response?.data?.errors?.conflicts ?? result?.conflicts ?? [];
  const checkError = check.isError ? parseServerError(check.error, tr("Can't Activate This Version")) : null;
  const canActivate = !!result?.can_activate && conflicts.length === 0;

  const handleActivate = () => {
    clearFormError();
    activate.mutate(
      { versionId: version.id },
      { onSuccess: () => handleClose(), onError: handleServerError },
    );
  };

  return (
    <div className="w-100 font-size-sm">
      <div className="d-flex flex-row align-items-center justify-content-between border-bottom px-3 py-2 bg-iron-50 rounded-top-4">
        <div className="d-flex align-items-center gap-2">
          <CalendarCheck size={16} />
          <span className="fw-semibold">Activate {version?.label ?? "version"}</span>
        </div>
        <button
          onClick={handleClose}
          className="border-none bg-transparent p-0 d-grid"
          style={{ width: "2rem", height: "2rem", placeItems: "center" }}
          aria-label={tr("Close")}
        >
          <CircleX size={16} />
        </button>
      </div>

      <div className="d-flex flex-column gap-2 px-3 py-3" style={{ maxHeight: "60dvh", overflowY: "auto" }}>
        <FormErrorBanner ref={errorBannerRef} error={formError} onDismiss={clearFormError} className="mb-0" />

        {check.isLoading ? (
          <div className="d-flex flex-column gap-2">
            <RectangleSkeleton width="100%" height="2.5rem" />
            <RectangleSkeleton width="100%" height="3.5rem" />
          </div>
        ) : checkError ? (
          <div className="d-flex align-items-start gap-2 bg-old-lace-50 text-old-lace-700 rounded-3 p-2">
            <CircleAlert size={14} className="flex-shrink-0 mt-1" />
            <div className="d-flex flex-column">
              <span className="fw-medium">{checkError.title}</span>
              {checkError.messages.map((message) => (
                <span key={message} className="font-size-xs">{message}</span>
              ))}
            </div>
          </div>
        ) : (
          <>
            <span className="text-iron-600">
              <T>Students, teachers and parents will see this version as the semester timetable.</T>
            </span>

            <div className="d-flex align-items-center gap-2 border rounded-3 bg-iron-50 px-2 py-2">
              <VersionBox label={result?.replaces?.label ?? tr("None")} caption={result?.replaces ? tr("Currently active") : tr("Nothing active yet")} muted />
              <ArrowRight size={14} className="text-iron-400 flex-shrink-0" />
              <VersionBox label={version?.label} caption={`${result?.slot_count ?? 0} slots`} />
            </div>

            {conflicts.length === 0 ? (
              <div className="d-flex align-items-center gap-2 bg-fern-50 text-fern-700 rounded-3 px-2 py-1">
                <CircleCheckBig size={14} />
                <span><T>No clashes with other timetables or joint courses. Ready to activate.</T></span>
              </div>
            ) : (
              <ConflictList conflicts={conflicts} />
            )}
          </>
        )}
      </div>

      <div className="d-flex flex-row align-items-center justify-content-end gap-2 border-top px-3 py-2">
        <Button variant="secondary" size="sm" onClick={handleClose}>
          <T>Cancel</T>
        </Button>
        <Button disabled={!canActivate} loading={activate.isPending} onClick={handleActivate}>
          <T>Activate timetable</T>
        </Button>
      </div>
    </div>
  );
}

export default ActivateTimetableVersion;

function VersionBox({ label, caption, muted }) {
  return (
    <div className={`d-flex flex-column flex-fill rounded-3 px-2 py-1 ${muted ? "" : "bg-white border"}`}>
      <span className={`fw-medium ${muted ? "text-iron-600" : ""}`}>{label ?? "—"}</span>
      <span className="font-size-xs text-iron-500">{caption}</span>
    </div>
  );
}

function ConflictList({ conflicts }) {
  return (
    <div className="d-flex flex-column gap-2">
      <div className="d-flex align-items-start gap-2 bg-red-50 text-red-700 rounded-3 px-2 py-1">
        <CircleAlert size={14} className="flex-shrink-0 mt-1" />
        <span>
          {conflicts.length} {conflicts.length === 1 ? "lesson clashes" : "lessons clash"} with timetables already in use.
          Resolve {conflicts.length === 1 ? "it" : "them"} and generate again before activating.
        </span>
      </div>
      <div className="border rounded-3">
        <AnimatePresence initial={false}>
          {conflicts.map((conflict, index) => {
            const clash = CLASH[conflict.type] ?? CLASH.teacher;
            const Icon = clash.icon;
            return (
              <motion.div
                key={`${conflict.type}-${conflict.day}-${conflict.time}-${index}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className={`d-flex flex-column gap-1 px-2 py-2 ${index ? "border-top" : ""}`}
              >
                <div className="d-flex align-items-center gap-2 font-size-xs text-iron-500">
                  <span className="d-inline-flex align-items-center gap-1 text-red-700 fw-medium">
                    <Icon size={11} /> {clash.label}
                  </span>
                  <span>·</span>
                  <span className="d-inline-flex align-items-center gap-1">
                    <Clock size={11} /> {conflict.day_label} {conflict.time}
                  </span>
                  <span>·</span>
                  <span>{AGAINST[conflict.against] ?? conflict.against}</span>
                </div>
                <span>{conflict.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
