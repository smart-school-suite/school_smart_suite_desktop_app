import { useCallback } from "react";
import { useSelector } from "react-redux";
import { checkForUpdate, installUpdate } from "../../services/desktopUpdate";
import { persistor } from "../../store/store";

const FLUSH_LIMIT_MS = 3000;

/** The current update state and the two things a user can do about it. */
export default function useDesktopUpdate() {
  const snapshot = useSelector((state) => state.desktopUpdate.snapshot);

  // Failures come back in the snapshot, so there is nothing to handle here.
  const check = useCallback(() => checkForUpdate().catch(() => {}), []);

  const restartAndInstall = useCallback(async () => {
    // The app closes while installing: write saved state to disk first.
    await Promise.race([
      persistor.flush(),
      new Promise((resolve) => setTimeout(resolve, FLUSH_LIMIT_MS)),
    ]).catch(() => {});
    await installUpdate().catch(() => {});
  }, []);

  return { snapshot, check, restartAndInstall };
}
