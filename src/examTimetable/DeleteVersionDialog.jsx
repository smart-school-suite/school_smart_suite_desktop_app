import { Trash2 } from "lucide-react";
import ConfirmDialog from "../components/Modals/ConfirmDialog";
import { Outcomes, plural } from "../ModalContent/Student/StudentActionDialog";
import { hasGeneratedTimetable, isGenerating, SCHEDULER_STATUS } from "../utils/semesterTimetable/schedulerStatus";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import { tr } from "../i18n/T";

/** Why a version can't be deleted, or null when it can. */
export const versionDeleteBlocker = (version, kind) => {
  if (version?.is_active) {
    return tr("{{label}} is the {{noun}} timetable students and invigilators see. Activate another version first, then delete this one.", { label: version.label, noun: kind.noun });
  }
  if (isGenerating(version)) {
    return tr("{{label}} is still being generated. Wait for generation to finish, then delete it.", { label: version.label });
  }
  return null;
};

/** Confirms deleting an exam (or resit) timetable version and says what goes with it. */
export default function DeleteVersionDialog({ version, configuredCount = 0, handleClose }) {
  const kind = useTimetableKind();
  const { mutate: deleteVersion, isPending } = kind.mutations.useDeleteVersion();
  const viewing = useKindState((state) => state.timetableVersion?.id === version?.id);
  const blocker = versionDeleteBlocker(version, kind);

  const items = blocker
    ? [{ tone: "info", text: blocker }]
    : [
        {
          tone: "lose",
          text: configuredCount
            ? tr("Its constraint settings ({{plural}} set) are deleted.", { plural: plural(configuredCount, "constraint") })
            : tr("Its constraint settings are deleted."),
        },
        ...(hasGeneratedTimetable(version) || version?.scheduler_status === SCHEDULER_STATUS.FAILED
          ? [{ tone: "lose", text: tr("Its generated timetable, problems and suggested fixes are deleted.") }]
          : []),
        { tone: "keep", text: tr("Other versions and the active timetable are not affected.") },
        ...(viewing ? [{ tone: "info", text: tr("You are viewing it: the latest remaining version opens instead.") }] : []),
      ];

  return (
    <ConfirmDialog
      icon={Trash2}
      tone="danger"
      title={tr("Delete {{label}}", { label: version?.label })}
      description={blocker ? tr("This version can't be deleted right now.") : tr("This can't be undone.")}
      confirmLabel={tr("Delete version")}
      onConfirm={() => deleteVersion(version.id, { onSuccess: () => handleClose?.() })}
      onCancel={handleClose}
      isPending={isPending}
      confirmDisabled={Boolean(blocker)}
      cancelDisabled={isPending}
    >
      <Outcomes title={blocker ? null : tr("What happens")} items={items} />
    </ConfirmDialog>
  );
}
