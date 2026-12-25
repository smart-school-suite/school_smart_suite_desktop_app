import { invoke, isTauri } from "@tauri-apps/api/core";
import { listen } from "@tauri-apps/api/event";

const STATE_EVENT = "updater://state";

/** Calls `onSnapshot` now and after every change. Returns a function that stops it. */
export async function watchUpdateState(onSnapshot) {
  if (!isTauri()) return () => {};
  const stop = await listen(STATE_EVENT, (event) => onSnapshot(event.payload));
  onSnapshot(await invoke("updater_state"));
  return stop;
}

/** Looks for an update and downloads it in the background. */
export const checkForUpdate = () => invoke("updater_check");

/** Installs the downloaded update. The app closes and reopens by itself. */
export const installUpdate = () => invoke("updater_install");
