import { createSlice } from "@reduxjs/toolkit";

/**
 * A copy of the update state owned by the desktop shell (src-tauri/src/updater.rs).
 * Never persisted: it describes the running app, not a preference.
 */
const desktopUpdateSlice = createSlice({
  name: "desktopUpdate",
  initialState: {
    snapshot: null,
    // The notice the user closed, e.g. "2.8.0:ready". Forgotten on restart.
    dismissedNotice: null,
  },
  reducers: {
    setUpdateSnapshot: (state, action) => {
      state.snapshot = action.payload;
    },
    dismissUpdateNotice: (state, action) => {
      state.dismissedNotice = action.payload;
    },
  },
});

export const { setUpdateSnapshot, dismissUpdateNotice } = desktopUpdateSlice.actions;
export default desktopUpdateSlice.reducer;
