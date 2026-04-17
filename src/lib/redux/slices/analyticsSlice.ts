import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface DailyMetric {
  date: string;
  activeUsers: number;
  sessionsStarted: number;
  avgWatchTime: number;
  revenue: number;
}

export interface AnalyticsData {
  totalActiveUsers: number;
  totalSessionsStarted: number;
  avgWatchTimeMinutes: number;
  totalRevenue: number;
  dailyMetrics: DailyMetric[];
  genreBreakdown: Record<string, number>; // genre -> count
  languageBreakdown: Record<string, number>; // language -> count
  deviceBreakdown: Record<string, number>; // device -> count
  peakHours: Record<string, number>; // hour -> views
  topContent: { id: string; title: string; views: number }[];
  conversionRateTopups: number; // percentage
  avgSessionDuration: number; // minutes
}

export interface AnalyticsState {
  data: AnalyticsData;
  dateRange: { from: string; to: string };
  selectedRegion: string;
  selectedLanguage: string | null;
  selectedGenre: string | null;
  loading: boolean;
  error: string | null;
}

const initialState: AnalyticsState = {
  data: {
    totalActiveUsers: 45230,
    totalSessionsStarted: 128450,
    avgWatchTimeMinutes: 42,
    totalRevenue: 2850000,
    dailyMetrics: [
      { date: "2026-04-10", activeUsers: 12450, sessionsStarted: 34120, avgWatchTime: 38, revenue: 95000 },
      { date: "2026-04-11", activeUsers: 13210, sessionsStarted: 35890, avgWatchTime: 40, revenue: 102000 },
      { date: "2026-04-12", activeUsers: 14320, sessionsStarted: 38450, avgWatchTime: 42, revenue: 108500 },
      { date: "2026-04-13", activeUsers: 13890, sessionsStarted: 37120, avgWatchTime: 41, revenue: 105200 },
      { date: "2026-04-14", activeUsers: 15120, sessionsStarted: 40230, avgWatchTime: 44, revenue: 112800 },
      { date: "2026-04-15", activeUsers: 16450, sessionsStarted: 42890, avgWatchTime: 45, revenue: 118900 },
      { date: "2026-04-16", activeUsers: 17230, sessionsStarted: 45120, avgWatchTime: 46, revenue: 125000 }
    ],
    genreBreakdown: {
      "Action": 28500,
      "Comedy": 22340,
      "Drama": 19870,
      "Romance": 15620,
      "Thriller": 18450,
      "Kids": 12340,
      "Regional": 21340
    },
    languageBreakdown: {
      "Hindi": 45230,
      "English": 32450,
      "Tamil": 28900,
      "Telugu": 22340,
      "Marathi": 18900,
      "Kannada": 12340
    },
    deviceBreakdown: {
      "Mobile": 65000,
      "Tablet": 28000,
      "Desktop": 35450
    },
    peakHours: {
      "6AM": 8900,
      "9AM": 12340,
      "12PM": 18900,
      "3PM": 14560,
      "6PM": 32450,
      "9PM": 48900,
      "12AM": 28900
    },
    topContent: [
      { id: "content-1", title: "Elite Strike", views: 45230 },
      { id: "content-2", title: "City Tales", views: 38920 },
      { id: "content-3", title: "Romance Journey", views: 34560 },
      { id: "content-4", title: "Comedy Night", views: 32100 },
      { id: "content-5", title: "Regional Gems", views: 28900 }
    ],
    conversionRateTopups: 34.5,
    avgSessionDuration: 42
  },
  dateRange: {
    from: "2026-04-10",
    to: "2026-04-16"
  },
  selectedRegion: "India",
  selectedLanguage: null,
  selectedGenre: null,
  loading: false,
  error: null
};

const analyticsSlice = createSlice({
  name: "analytics",
  initialState,
  reducers: {
    setAnalyticsData: (state, action: PayloadAction<AnalyticsData>) => {
      state.data = action.payload;
    },
    setDateRange: (state, action: PayloadAction<{ from: string; to: string }>) => {
      state.dateRange = action.payload;
    },
    setSelectedRegion: (state, action: PayloadAction<string>) => {
      state.selectedRegion = action.payload;
    },
    setSelectedLanguage: (state, action: PayloadAction<string | null>) => {
      state.selectedLanguage = action.payload;
    },
    setSelectedGenre: (state, action: PayloadAction<string | null>) => {
      state.selectedGenre = action.payload;
    },
    updateDailyMetric: (state, action: PayloadAction<DailyMetric>) => {
      const index = state.data.dailyMetrics.findIndex((m) => m.date === action.payload.date);
      if (index !== -1) {
        state.data.dailyMetrics[index] = action.payload;
      }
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
  setAnalyticsData,
  setDateRange,
  setSelectedRegion,
  setSelectedLanguage,
  setSelectedGenre,
  updateDailyMetric,
  setLoading,
  setError
} = analyticsSlice.actions;

export const selectAnalyticsState = (state: { analytics: AnalyticsState }) => state.analytics;
export const selectAnalyticsData = (state: { analytics: AnalyticsState }) => state.analytics.data;
export const selectDateRange = (state: { analytics: AnalyticsState }) => state.analytics.dateRange;
export const selectGenreBreakdown = (state: { analytics: AnalyticsState }) => state.analytics.data.genreBreakdown;
export const selectLanguageBreakdown = (state: { analytics: AnalyticsState }) => state.analytics.data.languageBreakdown;
export const selectDeviceBreakdown = (state: { analytics: AnalyticsState }) => state.analytics.data.deviceBreakdown;
export const selectPeakHours = (state: { analytics: AnalyticsState }) => state.analytics.data.peakHours;

export default analyticsSlice.reducer;
