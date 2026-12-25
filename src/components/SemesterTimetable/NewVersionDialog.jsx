import { Layers } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch, useSelector } from "react-redux";
import ConfirmDialog from "../Modals/ConfirmDialog";
import { useCreateSemesterTimetableVersion } from "../../hooks/semesterTimetable/useCreateSemesterTimetableVersion";
import { VERSION_CONSTRAINTS_KEY } from "../../hooks/semesterTimetable/useVersionConstraints";
import { saveSemesterTimetableVersionConstraints } from "../../services/semesterTimetable";
import { setTimetableVersion } from "../../Slices/SemesterTimetable/semesterTimetableSlice";
import { constraintSnapshot } from "../../utils/semesterTimetable/constraintConfig";
import { SECTION_HEADING_CLASS } from "../../utils/finance/additionalFeePayment";
import T, { tr } from "../../i18n/T";

const EMPTY = "empty";
const CURRENT = "current";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

export function SourceTile({ selected, disabled, onClick, title, meta }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`semester-choice border rounded-3 p-2 text-start d-flex flex-column gap-1 w-100 ${
        selected ? "semester-choice--selected" : ""
      } ${disabled ? "semester-choice--taken" : ""}`}
    >
      <span className="fw-medium">{title}</span>
      <span className="font-size-xs text-iron-500">{meta}</span>
    </button>
  );
}

/**
 * A new version starts with the settings of an earlier version, or empty.
 * Each version keeps its own settings, so results can be compared.
 */
export default function NewVersionDialog({ versions = [], handleClose }) {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const { schoolSemester, timetableVersion, hard_constraints, soft_constraints } = useSelector(
    (state) => state.semesterTimetable,
  );
  const { mutateAsync: createVersion, isPending } = useCreateSemesterTimetableVersion();
  const [saving, setSaving] = useState(false);

  const live = constraintSnapshot(hard_constraints, soft_constraints);
  // The selected version's settings are the ones in the store (newest edits).
  const configuredOf = (version) =>
    version.id === timetableVersion?.id ? live.configured : version.configured_constraints ?? [];
  const sources = versions.map((version) => ({ version, configured: configuredOf(version) }));
  // With no version yet, the settings on screen belong to none: offer them.
  const offerCurrent = versions.length === 0 && live.configured.length > 0;

  const initial =
    (timetableVersion && configuredOf(timetableVersion).length > 0 && timetableVersion.id) ||
    sources.find((source) => source.configured.length > 0)?.version.id ||
    (offerCurrent ? CURRENT : EMPTY);
  const [source, setSource] = useState(initial);
  const nextNumber = Math.max(0, ...versions.map((version) => Number(version.version_number) || 0)) + 1;

  const create = async () => {
    const useLive = source === CURRENT || source === timetableVersion?.id;
    setSaving(true);
    try {
      const response = await createVersion({
        school_semester_id: schoolSemester?.id,
        ...(!useLive && source !== EMPTY && { copy_from_version_id: source }),
      });
      const created = response?.data;
      if (!created?.id) return;
      if (useLive) {
        const saved = await saveSemesterTimetableVersionConstraints({ versionId: created.id, constraints: live });
        queryClient.setQueryData([VERSION_CONSTRAINTS_KEY, created.id], saved);
      }
      dispatch(setTimetableVersion({ ...created, is_latest: true }));
      handleClose?.();
    } catch {
      // The create hook already shows what went wrong.
    } finally {
      setSaving(false);
    }
  };

  return (
    <ConfirmDialog
      icon={Layers}
      title={tr("New version · Version {{nextNumber}}", { nextNumber })}
      description={tr("Each version keeps its own constraint settings, so you always know which settings produced a timetable. Choose what the new version starts with.")}
      confirmLabel={tr("Create version")}
      onConfirm={create}
      onCancel={handleClose}
      isPending={isPending || saving}
      cancelDisabled={isPending || saving}
    >
      <div className="d-flex flex-column gap-2">
        <span className={SECTION_HEADING_CLASS}><T>Start with</T></span>
        <div className="d-flex flex-column gap-2" style={{ maxHeight: "16rem", overflowY: "auto" }}>
          {offerCurrent && (
            <SourceTile
              selected={source === CURRENT}
              onClick={() => setSource(CURRENT)}
              title={tr("The current settings")}
              meta={`${plural(live.configured.length, "constraint")} set`}
            />
          )}
          {sources.map(({ version, configured }) => (
            <SourceTile
              key={version.id}
              selected={source === version.id}
              disabled={configured.length === 0}
              onClick={() => setSource(version.id)}
              title={tr("Copy {{label}}'s settings", { label: version.label })}
              meta={
                configured.length
                  ? `${plural(configured.length, "constraint")} set${version.id === timetableVersion?.id ? " · the version you are viewing" : ""}`
                  : tr("No settings saved")
              }
            />
          ))}
          <SourceTile
            selected={source === EMPTY}
            onClick={() => setSource(EMPTY)}
            title={tr("Start empty")}
            meta={tr("Configure every constraint from scratch.")}
          />
        </div>
      </div>
    </ConfirmDialog>
  );
}
