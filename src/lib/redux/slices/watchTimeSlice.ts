import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface WatchTimeState {
  remainingSeconds: number;
  purchasedPackName: string;
  purchasedSeconds: number;
  lowTimeThresholdSeconds: number;
}

const initialState: WatchTimeState = {
  remainingSeconds: 2 * 60 * 60 + 14 * 60,
  purchasedPackName: "Train Journey Pack",
  purchasedSeconds: 2 * 60 * 60 + 30 * 60,
  lowTimeThresholdSeconds: 30 * 60
};

const watchTimeSlice = createSlice({
  name: "watchTime",
  initialState,
  reducers: {
    hydrateWatchTime(_state, action: PayloadAction<WatchTimeState>) {
      return action.payload;
    },
    tickWatchTime(state, action: PayloadAction<number | undefined>) {
      const decrement = action.payload ?? 1;
      state.remainingSeconds = Math.max(0, state.remainingSeconds - decrement);
    },
    addWatchTime(state, action: PayloadAction<{ minutes: number; packName: string }>) {
      state.remainingSeconds += action.payload.minutes * 60;
      state.purchasedSeconds += action.payload.minutes * 60;
      state.purchasedPackName = action.payload.packName;
    },
    setRemainingSeconds(state, action: PayloadAction<number>) {
      state.remainingSeconds = Math.max(0, action.payload);
    }
  }
});

export const { hydrateWatchTime, tickWatchTime, addWatchTime, setRemainingSeconds } = watchTimeSlice.actions;
export const watchTimeReducer = watchTimeSlice.reducer;
export const selectWatchTime = (state: { watchTime: WatchTimeState }) => state.watchTime;
