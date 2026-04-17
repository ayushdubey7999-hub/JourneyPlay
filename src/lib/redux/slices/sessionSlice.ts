import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface TravelerSession {
  id: string;
  travelerId: string;
  ticketId: string;
  bundleId: string;
  startTime: string;
  endTime: string | null;
  remainingHours: number;
  watchedMinutes: number;
  status: "active" | "paused" | "completed" | "expired";
  device: "mobile" | "tablet" | "desktop";
  contentWatched: string[]; // content IDs
  lastActivityTime: string;
}

export interface TopUpTransaction {
  id: string;
  sessionId: string;
  hours: number;
  price: number;
  timestamp: string;
  paymentMethod: string;
  status: "completed" | "failed" | "pending";
}

export interface SessionState {
  sessions: TravelerSession[];
  topUpTransactions: TopUpTransaction[];
  selectedSessionId: string | null;
  loading: boolean;
  error: string | null;
  sessionFilter: "all" | "active" | "completed" | "expired";
  sortBy: "recent" | "remaining-hours" | "watch-time";
}

const initialState: SessionState = {
  sessions: [
    {
      id: "session-1",
      travelerId: "traveler-1",
      ticketId: "ticket-001",
      bundleId: "bundle-2",
      startTime: "2026-04-16T14:30:00Z",
      endTime: null,
      remainingHours: 1.5,
      watchedMinutes: 30,
      status: "active",
      device: "mobile",
      contentWatched: ["content-1", "content-2"],
      lastActivityTime: "2026-04-16T15:10:00Z"
    },
    {
      id: "session-2",
      travelerId: "traveler-2",
      ticketId: "ticket-002",
      bundleId: "bundle-3",
      startTime: "2026-04-15T08:00:00Z",
      endTime: "2026-04-15T18:00:00Z",
      remainingHours: 0,
      watchedMinutes: 300,
      status: "completed",
      device: "tablet",
      contentWatched: ["content-1", "content-3", "content-4", "content-5"],
      lastActivityTime: "2026-04-15T18:00:00Z"
    },
    {
      id: "session-3",
      travelerId: "traveler-3",
      ticketId: "ticket-003",
      bundleId: "bundle-1",
      startTime: "2026-04-16T06:00:00Z",
      endTime: "2026-04-16T07:15:00Z",
      remainingHours: 0,
      watchedMinutes: 75,
      status: "expired",
      device: "mobile",
      contentWatched: ["content-2"],
      lastActivityTime: "2026-04-16T07:15:00Z"
    }
  ],
  topUpTransactions: [
    {
      id: "topup-1",
      sessionId: "session-1",
      hours: 2,
      price: 49,
      timestamp: "2026-04-16T15:00:00Z",
      paymentMethod: "credit_card",
      status: "completed"
    },
    {
      id: "topup-2",
      sessionId: "session-2",
      hours: 1,
      price: 19,
      timestamp: "2026-04-15T12:00:00Z",
      paymentMethod: "wallet",
      status: "completed"
    }
  ],
  selectedSessionId: null,
  loading: false,
  error: null,
  sessionFilter: "all",
  sortBy: "recent"
};

const sessionSlice = createSlice({
  name: "session",
  initialState,
  reducers: {
    addSession: (state, action: PayloadAction<TravelerSession>) => {
      state.sessions.push(action.payload);
    },
    updateSession: (state, action: PayloadAction<TravelerSession>) => {
      const index = state.sessions.findIndex((s) => s.id === action.payload.id);
      if (index !== -1) {
        state.sessions[index] = action.payload;
      }
    },
    updateSessionStatus: (state, action: PayloadAction<{ id: string; status: TravelerSession["status"] }>) => {
      const session = state.sessions.find((s) => s.id === action.payload.id);
      if (session) {
        session.status = action.payload.status;
      }
    },
    selectSession: (state, action: PayloadAction<string | null>) => {
      state.selectedSessionId = action.payload;
    },
    addTopUpTransaction: (state, action: PayloadAction<TopUpTransaction>) => {
      state.topUpTransactions.push(action.payload);
      const session = state.sessions.find((s) => s.id === action.payload.sessionId);
      if (session && action.payload.status === "completed") {
        session.remainingHours += action.payload.hours;
      }
    },
    updateTopUpStatus: (state, action: PayloadAction<{ id: string; status: TopUpTransaction["status"] }>) => {
      const topup = state.topUpTransactions.find((t) => t.id === action.payload.id);
      if (topup) {
        topup.status = action.payload.status;
      }
    },
    updateWatchedContent: (state, action: PayloadAction<{ sessionId: string; contentId: string }>) => {
      const session = state.sessions.find((s) => s.id === action.payload.sessionId);
      if (session && !session.contentWatched.includes(action.payload.contentId)) {
        session.contentWatched.push(action.payload.contentId);
      }
    },
    decreaseRemainingHours: (state, action: PayloadAction<{ sessionId: string; minutes: number }>) => {
      const session = state.sessions.find((s) => s.id === action.payload.sessionId);
      if (session) {
        const hoursToDeduct = action.payload.minutes / 60;
        session.remainingHours = Math.max(0, session.remainingHours - hoursToDeduct);
        session.watchedMinutes += action.payload.minutes;
        session.lastActivityTime = new Date().toISOString();
      }
    },
    suspendSession: (state, action: PayloadAction<string>) => {
      const session = state.sessions.find((s) => s.id === action.payload);
      if (session) {
        session.status = "paused";
      }
    },
    setSessionFilter: (state, action: PayloadAction<SessionState["sessionFilter"]>) => {
      state.sessionFilter = action.payload;
    },
    setSortBy: (state, action: PayloadAction<SessionState["sortBy"]>) => {
      state.sortBy = action.payload;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    }
  }
});

export const {
  addSession,
  updateSession,
  updateSessionStatus,
  selectSession,
  addTopUpTransaction,
  updateTopUpStatus,
  updateWatchedContent,
  decreaseRemainingHours,
  suspendSession,
  setSessionFilter,
  setSortBy,
  setLoading,
  setError
} = sessionSlice.actions;

export const selectSessionState = (state: { session: SessionState }) => state.session;
export const selectAllSessions = (state: { session: SessionState }) => {
  const { sessions, sessionFilter } = state.session;
  if (sessionFilter === "all") return sessions;
  return sessions.filter((s) => s.status === sessionFilter);
};
export const selectActiveSessions = (state: { session: SessionState }) => 
  state.session.sessions.filter((s) => s.status === "active");
export const selectTopUpTransactions = (state: { session: SessionState }) => state.session.topUpTransactions;
export const selectSelectedSession = (state: { session: SessionState }) => {
  if (!state.session.selectedSessionId) return null;
  return state.session.sessions.find((s) => s.id === state.session.selectedSessionId);
};

export default sessionSlice.reducer;
