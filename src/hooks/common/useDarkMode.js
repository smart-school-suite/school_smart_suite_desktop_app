import { useContext, useSyncExternalStore } from "react";
import { ReactReduxContext } from "react-redux";

const noSubscribe = () => () => {};

// The app's dark-mode setting (state.theme.darkMode). Safe outside a redux
// Provider (tests, previews): it then reports light mode.
export function useDarkMode() {
  const store = useContext(ReactReduxContext)?.store;
  return useSyncExternalStore(store ? store.subscribe : noSubscribe, () => Boolean(store?.getState().theme?.darkMode));
}
