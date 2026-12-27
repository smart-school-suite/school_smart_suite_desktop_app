import { ArrowDownToLine } from "lucide-react";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch, useStore } from "react-redux";
import ConfirmDialog from "../components/Modals/ConfirmDialog";
import { SourceTile } from "../components/SemesterTimetable/NewVersionDialog";
import { SECTION_HEADING_CLASS } from "../utils/finance/additionalFeePayment";
import { CLEARABLE } from "../utils/examTimetable/versionSettings";
import { useTimetableKind } from "./TimetableKindContext";
import { versionSettingsKey } from "./useVersionSettings";
import T, { tr } from "../i18n/T";

const plural = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;

/**
 * Copies another version's constraint settings into the selected version,
 * replacing its own. The copy is saved like any edit, and `onCopied` gets the
 * settings it replaced so the caller can offer Undo.
 */
export default function CopySettingsDialog({ target, versions = [], handleClose, onCopied }) {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const store = useStore();
  const queryClient = useQueryClient();
  const sources = versions.filter((version) => version.id !== target.id);
  const [source, setSource] = useState(() => sources.find((version) => version.configured_constraints?.length)?.id ?? null);
  const [isPending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const copy = async () => {
    setPending(true);
    setFailed(false);
    try {
      const response = await queryClient.fetchQuery({
        queryKey: [versionSettingsKey(kind), source],
        queryFn: () => kind.versionSettings.get(source),
        staleTime: 0,
      });
      const saved = response?.data?.settings?.constraints ?? {};
      const current = store.getState()[kind.stateKey]?.constraints ?? {};
      const previous = Object.fromEntries(CLEARABLE.map((key) => [key, current[key]]));
      dispatch(kind.actions.loadConstraints(saved));
      onCopied?.({ previous, from: versions.find((version) => version.id === source) });
      handleClose?.();
    } catch {
      setFailed(true);
      setPending(false);
    }
  };

  return (
    <ConfirmDialog
      icon={ArrowDownToLine}
      title={tr("Copy settings into {{label}}", { label: target.label })}
      description={tr("The settings of the version you choose replace those of {{label}}. You can undo right after.", { label: target.label })}
      confirmLabel={tr("Copy settings")}
      onConfirm={copy}
      onCancel={handleClose}
      isPending={isPending}
      cancelDisabled={isPending}
      confirmDisabled={!source}
    >
      <div className="d-flex flex-column gap-2">
        <span className={SECTION_HEADING_CLASS}><T>Copy from</T></span>
        <div className="d-flex flex-column gap-2" style={{ maxHeight: "16rem", overflowY: "auto" }}>
          {sources.map((version) => {
            const count = version.configured_constraints?.length ?? 0;
            return (
              <SourceTile
                key={version.id}
                selected={source === version.id}
                disabled={count === 0}
                onClick={() => setSource(version.id)}
                title={version.label}
                meta={count ? `${plural(count, "constraint")} set` : tr("No settings saved")}
              />
            );
          })}
        </div>
        {failed && <span className="font-size-xs text-red-600"><T>Could not load that version's settings. Try again.</T></span>}
      </div>
    </ConfirmDialog>
  );
}
