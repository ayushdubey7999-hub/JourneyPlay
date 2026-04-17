import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

import type { JourneyTravelMode } from "@/lib/ott-data";

export interface JourneyState {
  travelMode: JourneyTravelMode;
  route: string;
  origin: string;
  destination: string;
  estimatedJourneySeconds: number;
  remainingJourneySeconds: number;
  journeyLabel: string;
}

const initialState: JourneyState = {
  travelMode: "train",
  route: "Delhi -> Mumbai",
  origin: "Delhi",
  destination: "Mumbai",
  estimatedJourneySeconds: 5 * 60 * 60 + 30 * 60,
  remainingJourneySeconds: 3 * 60 * 60 + 45 * 60,
  journeyLabel: "Rajdhani corridor"
};

const journeySlice = createSlice({
  name: "journey",
  initialState,
  reducers: {
    tickJourneyTime(state, action: PayloadAction<number | undefined>) {
      const decrement = action.payload ?? 1;
      state.remainingJourneySeconds = Math.max(0, state.remainingJourneySeconds - decrement);
    },
    setJourneyRoute(state, action: PayloadAction<Pick<JourneyState, "travelMode" | "route" | "origin" | "destination" | "estimatedJourneySeconds" | "remainingJourneySeconds" | "journeyLabel">>) {
      state.travelMode = action.payload.travelMode;
      state.route = action.payload.route;
      state.origin = action.payload.origin;
      state.destination = action.payload.destination;
      state.estimatedJourneySeconds = action.payload.estimatedJourneySeconds;
      state.remainingJourneySeconds = action.payload.remainingJourneySeconds;
      state.journeyLabel = action.payload.journeyLabel;
    }
  }
});

export const { tickJourneyTime, setJourneyRoute } = journeySlice.actions;
export const journeyReducer = journeySlice.reducer;
export const selectJourney = (state: { journey: JourneyState }) => state.journey;
