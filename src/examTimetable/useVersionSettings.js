import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useDispatch, useStore } from "react-redux";
import { settingsKey, settingsSnapshot } from "../utils/examTimetable/versionSettings";
import { useKindState, useTimetableKind } from "./TimetableKindContext";

const SAVE_DELAY_MS = 700;

export const versionSettingsKey = (kind) => `${kind.keys.versions}-settings`;

/** A version's saved settings: { settings, generated_settings, settings_changed, … }. */
export function useVersionSettings(versionId) {
  const kind = useTimetableKind();
  return useQuery({
    queryKey: [versionSettingsKey(kind), versionId],
    queryFn: () => kind.versionSettings.get(versionId),
    enabled: Boolean(versionId),
    // The store holds the live copy; this is only re-read on selection.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });
}

/**
 * Settings belong to the selected version, as on the semester timetable. When
 * a version is selected its settings are loaded into the store, and edits are
 * saved back to it shortly after they are made (an edit still waiting is
 * saved before switching). A version from before settings were kept (none
 * saved) adopts the current ones.
 */
export function useVersionSettingsSync() {
  const kind = useTimetableKind();
  const dispatch = useDispatch();
  const store = useStore();
  const queryClient = useQueryClient();
  const versionId = useKindState((state) => state.timetableVersion?.id ?? null);
  const constraints = useKindState((state) => state.constraints);
  const defaults = useKindState((state) => state.defaults);
  const { data, isSuccess } = useVersionSettings(versionId);

  const loadedFor = useRef(null); // version whose settings are in the store
  const lastSaved = useRef(null); // settingsKey last saved for that version
  const pending = useRef(null); // { versionId, snapshot, timer }

  const save = (target, snapshot) => {
    lastSaved.current = settingsKey(snapshot.constraints);
    return kind.versionSettings
      .save(target, snapshot)
      .then((response) => {
        queryClient.setQueryData([versionSettingsKey(kind), target], response);
        queryClient.invalidateQueries({ queryKey: [kind.keys.versions] });
      })
      .catch(() => {
        // Try again with the next edit.
        if (loadedFor.current === target) lastSaved.current = null;
      });
  };

  const flush = () => {
    const job = pending.current;
    if (!job) return;
    clearTimeout(job.timer);
    pending.current = null;
    save(job.versionId, job.snapshot);
  };

  // Load the selected version's settings once they arrive.
  useEffect(() => {
    if (!versionId) {
      loadedFor.current = null;
      return;
    }
    if (!isSuccess || loadedFor.current === versionId) return;
    flush();
    const saved = data?.data?.settings?.constraints ?? null;
    if (saved) dispatch(kind.actions.loadConstraints(saved));
    loadedFor.current = versionId;
    // Compared with the constraints as loaded (saved ones on top of the defaults).
    lastSaved.current = saved ? settingsKey(store.getState()[kind.stateKey].constraints) : null;
  }, [versionId, isSuccess, data, dispatch, kind, store]);

  // Save edits to the version they were made in.
  useEffect(() => {
    if (!versionId || loadedFor.current !== versionId) return;
    const snapshot = settingsSnapshot(constraints, defaults);
    if (settingsKey(snapshot.constraints) === lastSaved.current) return;
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = {
      versionId,
      snapshot,
      timer: setTimeout(() => {
        pending.current = null;
        save(versionId, snapshot);
      }, SAVE_DELAY_MS),
    };
  }, [constraints, defaults, versionId]);

  // Leaving the page: keep the last edit.
  useEffect(() => () => flush(), []);
}

/**
 * The selected version's settings as they stand: which constraints are set,
 * and whether they changed since its timetable was generated.
 */
export function useVersionSettingsStatus() {
  const version = useKindState((state) => state.timetableVersion);
  const constraints = useKindState((state) => state.constraints);
  const defaults = useKindState((state) => state.defaults);
  const { data } = useVersionSettings(version?.id);
  const generated = data?.data?.generated_settings?.constraints ?? null;
  const current = settingsSnapshot(constraints, defaults);

  return {
    configured: current.configured,
    changedSinceGeneration: Boolean(generated) && settingsKey(current.constraints) !== settingsKey({ ...constraints, ...generated }),
  };
}
