import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface PlaybackEntry {
  contentId: string;
  progressSeconds: number;
  completed: boolean;
}

export interface VideoState {
  activeContentId: string | null;
  isPlaying: boolean;
  lastWatchedContentId: string | null;
  playbackEntries: PlaybackEntry[];
}

const initialState: VideoState = {
  activeContentId: "signal-lost",
  isPlaying: true,
  lastWatchedContentId: "signal-lost",
  playbackEntries: [
    { contentId: "signal-lost", progressSeconds: 42 * 60, completed: false },
    { contentId: "late-night-mini", progressSeconds: 18 * 60, completed: false },
    { contentId: "window-seat-wins", progressSeconds: 9 * 60, completed: false }
  ]
};

const videoSlice = createSlice({
  name: "video",
  initialState,
  reducers: {
    startWatching(state, action: PayloadAction<string>) {
      state.activeContentId = action.payload;
      state.isPlaying = true;
      state.lastWatchedContentId = action.payload;

      const entry = state.playbackEntries.find((item) => item.contentId === action.payload);
      if (!entry) {
        state.playbackEntries.unshift({ contentId: action.payload, progressSeconds: 0, completed: false });
      }
    },
    resumeWatching(state, action: PayloadAction<string>) {
      state.activeContentId = action.payload;
      state.isPlaying = true;
      state.lastWatchedContentId = action.payload;
    },
    pauseWatching(state) {
      state.isPlaying = false;
    },
    tickPlayback(state, action: PayloadAction<number | undefined>) {
      if (!state.isPlaying || !state.activeContentId) {
        return;
      }

      const increment = action.payload ?? 1;
      const entry = state.playbackEntries.find((item) => item.contentId === state.activeContentId);
      if (!entry) {
        state.playbackEntries.unshift({ contentId: state.activeContentId, progressSeconds: increment, completed: false });
        return;
      }

      entry.progressSeconds += increment;
    },
    markCompleted(state, action: PayloadAction<string>) {
      const entry = state.playbackEntries.find((item) => item.contentId === action.payload);
      if (entry) {
        entry.completed = true;
      }
      if (state.activeContentId === action.payload) {
        state.isPlaying = false;
      }
    }
  }
});

export const { startWatching, resumeWatching, pauseWatching, tickPlayback, markCompleted } = videoSlice.actions;
export const videoReducer = videoSlice.reducer;
export const selectVideo = (state: { video: VideoState }) => state.video;
