import { Trash2 } from "lucide-react";
import { useSelector } from "react-redux";
import ConfirmDialog from "../Modals/ConfirmDialog";
import { Outcomes, plural } from "../../ModalContent/Student/StudentActionDialog";
import { useDeleteSemesterTimetableVersion } from "../../hooks/semesterTimetable/useDeleteSemesterTimetableVersion";
import { hasGeneratedTimetable, isGenerating, SCHEDULER_STATUS } from "../../utils/semesterTimetable/schedulerStatus";
import { tr } from "../../i18n/T";

/** Why a version can't be deleted, or null when it can. */
export const versionDeleteBlocker = (version) => {
  if (version?.is_active) {
    return `${version.label} is the timetable students and teachers see. Activate another version first, then delete this one.`;
  }
  if (isGenerating(version)) {
    return `${version.label} is still being generated. Wait for generation to finish, then delete it.`;
  }
  return null;
};

/** Confirms deleting a version and says what goes with it. */
export default function DeleteVersionDialog({ version, configuredCount = 0, handleClose }) {
  const { mutate: deleteVersion, isPending } = useDeleteSemesterTimetableVersion();
  const viewing = useSelector((state) => state.semesterTimetable.timetableVersion?.id === version?.id);
  const blocker = versionDeleteBlocker(version);

  const items = blocker
    ? [{ tone: "info", text: blocker }]
    : [
        {
          tone: "lose",
          text: configuredCount
            ? `Its constraint settings (${plural(configuredCount, "constraint")} set) are deleted.`
            : "Its constraint settings are deleted.",
        },
        ...(hasGeneratedTimetable(version) || version?.scheduler_status === SCHEDULER_STATUS.FAILED
          ? [{ tone: "lose", text: "Its generated timetable, problems and suggested fixes are deleted." }]
          : []),
        { tone: "keep", text: "Other versions and the published timetable are not affected." },
        ...(viewing ? [{ tone: "info", text: "You are viewing it: the latest remaining version opens instead." }] : []),
      ];

  return (
    <ConfirmDialog
      icon={Trash2}
      tone="danger"
      title={tr("Delete {{label}}", { label: version?.label })}
      description={blocker ? "This version can't be deleted right now." : "This can't be undone."}
      confirmLabel="Delete version"
      onConfirm={() => deleteVersion(version, { onSuccess: () => handleClose?.() })}
      onCancel={handleClose}
      isPending={isPending}
      confirmDisabled={Boolean(blocker)}
      cancelDisabled={isPending}
    >
      <Outcomes title={blocker ? null : "What happens"} items={items} />
    </ConfirmDialog>
  );
}
