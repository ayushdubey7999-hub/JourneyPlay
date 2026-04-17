import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { ContentLanguage } from "@/lib/ott-data";

export interface LanguageState {
  selectedLanguage: ContentLanguage;
  availableLanguages: ContentLanguage[];
}

const initialState: LanguageState = {
  selectedLanguage: "Hindi",
  availableLanguages: ["Hindi", "Tamil", "Telugu", "English"]
};

const languageSlice = createSlice({
  name: "language",
  initialState,
  reducers: {
    hydrateLanguageState(_state, action: PayloadAction<LanguageState>) {
      return action.payload;
    },
    setSelectedLanguage(state, action: PayloadAction<ContentLanguage>) {
      state.selectedLanguage = action.payload;
    }
  }
});

export const { hydrateLanguageState, setSelectedLanguage } = languageSlice.actions;
export const languageReducer = languageSlice.reducer;
export const selectLanguage = (state: { language: LanguageState }) => state.language;
