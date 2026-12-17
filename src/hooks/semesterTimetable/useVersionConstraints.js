import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getSemesterTimetableVersionConstraints,
  saveSemesterTimetableVersionConstraints,
} from "../../services/semesterTimetable";
import {
  loadConstraints,
  normalizeConstraintSettings,
} from "../../Slices/SemesterTimetable/semesterTimetableSlice";
import { constraintSnapshot, settingsKey } from "../../utils/semesterTimetable/constraintConfig";

export const VERSION_CONSTRAINTS_KEY = "semester-timetable-version-constraints";
const SAVE_DELAY_MS = 700;

/** A version's saved settings: { constraints, generated_constraints, constraints_changed, … }. */
export const useVersionConstraints = (versionId) =>
  useQuery({
    queryKey: [VERSION_CONSTRAINTS_KEY, versionId],
    queryFn: () => getSemesterTimetableVersionConstraints(versionId),
    enabled: Boolean(versionId),
    // The store holds the live copy; this is only re-read on selection.
    staleTime: Infinity,
    refetchOnWindowFocus: false,
  });

/**
 * Settings belong to the selected version. When a version is selected its
 * settings are loaded into the store, and edits are saved back to it shortly
 * after they are made (any edit still waiting is saved before switching).
 * A version saved before settings were kept (null) adopts the current ones.
 */
export function useVersionConstraintSync() {
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const versionId = useSelector((state) => state.semesterTimetable.timetableVersion?.id ?? null);
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  const soft = useSelector((state) => state.semesterTimetable.soft_constraints);
  const { data, isSuccess } = useVersionConstraints(versionId);

  const loadedFor = useRef(null); // version whose settings are in the store
  const lastSaved = useRef(null); // settingsKey last saved for that version
  const pending = useRef(null); // { versionId, snapshot, timer }

  const save = (target, snapshot) => {
    lastSaved.current = settingsKey(snapshot);
    return saveSemesterTimetableVersionConstraints({ versionId: target, constraints: snapshot })
      .then((response) => {
        queryClient.setQueryData([VERSION_CONSTRAINTS_KEY, target], response);
        queryClient.invalidateQueries({ queryKey: ["semester-timetable-versions"] });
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
    if (!versionId || !isSuccess || loadedFor.current === versionId) return;
    flush();
    const saved = data?.data?.constraints ?? null;
    dispatch(loadConstraints(saved));
    loadedFor.current = versionId;
    lastSaved.current = saved ? settingsKey(normalizeConstraintSettings(saved)) : null;
  }, [versionId, isSuccess, data, dispatch]);

  // Save edits to the version they were made in.
  useEffect(() => {
    if (!versionId || loadedFor.current !== versionId) return;
    const snapshot = constraintSnapshot(hard, soft);
    if (settingsKey(snapshot) === lastSaved.current) return;
    if (pending.current) clearTimeout(pending.current.timer);
    pending.current = {
      versionId,
      snapshot,
      timer: setTimeout(() => {
        pending.current = null;
        save(versionId, snapshot);
      }, SAVE_DELAY_MS),
    };
  }, [hard, soft, versionId]);

  // Leaving the page: keep the last edit.
  useEffect(() => () => flush(), []);
}

/**
 * The selected version's settings as they stand: which constraints are set,
 * and whether they changed since its timetable was generated (the result on
 * screen was produced by the generated ones).
 */
export function useVersionSettingsStatus() {
  const version = useSelector((state) => state.semesterTimetable.timetableVersion);
  const hard = useSelector((state) => state.semesterTimetable.hard_constraints);
  const soft = useSelector((state) => state.semesterTimetable.soft_constraints);
  const { data } = useVersionConstraints(version?.id);
  const generated = data?.data?.generated_constraints ?? null;
  const current = constraintSnapshot(hard, soft);

  return {
    version,
    configured: current.configured,
    generated,
    changedSinceGeneration:
      Boolean(generated) && settingsKey(current) !== settingsKey(normalizeConstraintSettings(generated)),
  };
}
