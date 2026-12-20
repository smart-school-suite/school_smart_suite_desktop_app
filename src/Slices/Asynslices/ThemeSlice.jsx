import { createSlice } from "@reduxjs/toolkit";

const ThemeSlice = createSlice({
  name: "theme",
  initialState: {
    darkMode: false,
    mode: null,
    syncWithTime: false,
    schedule: { start: "18:00", end: "06:00" },
    notifyOnAutoSwitch: true,
  },
  reducers: {
    setDarkMode: (state) => {
      state.darkMode = !state.darkMode;
      state.mode = state.darkMode ? "dark" : "light";
      state.syncWithTime = false;
    },
    setThemeMode: (state, action) => {
      state.mode = action.payload;
      state.syncWithTime = false;
    },
    setSyncWithTime: (state, action) => {
      state.syncWithTime = action.payload;
      if (!state.mode) state.mode = state.darkMode ? "dark" : "light";
    },
    setThemeSchedule: (state, action) => {
      state.schedule = { ...state.schedule, ...action.payload };
    },
    setNotifyOnAutoSwitch: (state, action) => {
      state.notifyOnAutoSwitch = action.payload;
    },
    applyDarkMode: (state, action) => {
      state.darkMode = action.payload;
    },
  },
});

export const {
  setDarkMode,
  setThemeMode,
  setSyncWithTime,
  setThemeSchedule,
  setNotifyOnAutoSwitch,
  applyDarkMode,
} = ThemeSlice.actions;
export default ThemeSlice.reducer;
