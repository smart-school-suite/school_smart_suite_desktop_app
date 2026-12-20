import { createSlice } from "@reduxjs/toolkit";

const LanguageSlice = createSlice({
  name: "language",
  initialState: {
    language: "en",
    timeFormat: "auto",
  },
  reducers: {
    setLanguage: (state, action) => {
      state.language = action.payload;
    },
    setTimeFormat: (state, action) => {
      state.timeFormat = action.payload;
    },
  },
});

export const { setLanguage, setTimeFormat } = LanguageSlice.actions;
export default LanguageSlice.reducer;
