import { Layers } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import ConfirmDialog from "../components/Modals/ConfirmDialog";
import { SourceTile } from "../components/SemesterTimetable/NewVersionDialog";
import { SECTION_HEADING_CLASS } from "../utils/finance/additionalFeePayment";
import { emptySettings, settingsSnapshot } from "../utils/examTimetable/versionSettings";
import { useKindState, useTimetableKind } from "./TimetableKindContext";
import T, { tr } from "../i18n/T";

const EMPTY = "empty";
const CURRENT = "current";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/**
 * A new exam (or resit) timetable version starts with the settings of an
 * earlier version, or empty. Each version keeps its own settings, so results
 * can be compared.
 */
export default function NewVersionDialog({ versions = [], initialSource = null, handleClose }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const { exam, timetableVersion, constraints, defaults } = useKindState((state) => state);
  const { mutate: createVersion, isPending } = kind.mutations.useCreateVersion();

  const live = settingsSnapshot(constraints, defaults);
  // The selected version's settings are the ones in the store (newest edits).
  const configuredOf = (version) =>
    version.id === timetableVersion?.id ? live.configured : version.configured_constraints ?? [];
  const sources = versions.map((version) => ({ version, configured: configuredOf(version) }));
  // With no version yet, the settings on screen belong to none: offer them.
  const offerCurrent = versions.length === 0 && live.configured.length > 0;

  const duplicated = initialSource ? versions.find((version) => version.id === initialSource) : null;
  // Duplicating a version copies its settings; one with none starts empty.
  const initial = duplicated
    ? configuredOf(duplicated).length > 0 ? duplicated.id : EMPTY
    : (timetableVersion && configuredOf(timetableVersion).length > 0 && timetableVersion.id) ||
    sources.find((source) => source.configured.length > 0)?.version.id ||
    (offerCurrent ? CURRENT : EMPTY);
  const [source, setSource] = useState(initial);
  const nextNumber = Math.max(0, ...versions.map((version) => Number(version.version_number) || 0)) + 1;

  const create = () => {
    const useLive = source === CURRENT || source === timetableVersion?.id;
    createVersion(
      {
        [kind.ownerKey]: exam.id,
        ...(useLive ? { settings: live } : source === EMPTY ? { settings: emptySettings(defaults) } : { copy_from_version_id: source }),
      },
      {
        onSuccess: (response) => {
          const created = response?.data;
          if (created?.id) dispatch(kind.actions.setVersion({ ...created, is_latest: true }));
          handleClose?.();
        },
      },
    );
  };

  return (
    <ConfirmDialog
      icon={Layers}
      title={tr("New version · Version {{nextNumber}}", { nextNumber })}
      description={tr("Each version keeps its own constraint settings, so you always know which settings produced a timetable. Choose what the new version starts with.")}
      confirmLabel={tr("Create version")}
      onConfirm={create}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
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
            meta={tr("Every constraint starts from the Exam Timetable Settings.")}
          />
        </div>
      </div>
    </ConfirmDialog>
  );
}
