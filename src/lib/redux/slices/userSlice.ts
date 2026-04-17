import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { ContentLanguage } from "@/lib/ott-data";

export interface UserState {
  id: string;
  name: string;
  role: "traveler" | "partner" | "admin";
  avatar: string;
  languagePreference: ContentLanguage;
  travelStyle: "short-haul" | "long-haul" | "overnight";
}

const initialState: UserState = {
  id: "user-home-01",
  name: "Aarav Mehta",
  role: "traveler",
  avatar: "AM",
  languagePreference: "Hindi",
  travelStyle: "long-haul"
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setLanguagePreference(state, action: PayloadAction<ContentLanguage>) {
      state.languagePreference = action.payload;
    }
  }
});

export const { setLanguagePreference } = userSlice.actions;
export const userReducer = userSlice.reducer;
export const selectUser = (state: { user: UserState }) => state.user;
