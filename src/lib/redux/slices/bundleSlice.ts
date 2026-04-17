import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface OttBundle {
  id: string;
  name: string;
  hours: number;
  price: number;
  description: string;
  contentCategories: string[];
  languages: string[];
  associatedPartners: string[]; // partner IDs
  regions: string[];
  isPromo: boolean;
  promoDiscount?: number; // percentage
  createdDate: string;
  status: "active" | "archived";
  assignedContentCount: number;
}

export interface OttContent {
  id: string;
  title: string;
  category: "movies" | "series" | "shorts" | "regional" | "kids";
  durationMinutes: number;
  language: string;
  rating: number;
  bundleIds: string[]; // which bundles this content appears in
  region: string;
  isFeatured: boolean;
  addedDate: string;
}

export interface BundleState {
  bundles: OttBundle[];
  content: OttContent[];
  selectedBundleId: string | null;
  loading: boolean;
  error: string | null;
  bundleFilter: "all" | "active" | "archived";
  contentFilter: string; // language or category filter
}

const initialState: BundleState = {
  bundles: [
    {
      id: "bundle-1",
      name: "Quick Watch (1h)",
      hours: 1,
      price: 19,
      description: "Perfect for short train journeys",
      contentCategories: ["shorts", "movies"],
      languages: ["Hindi", "English", "Tamil"],
      associatedPartners: ["partner-1", "partner-2"],
      regions: ["India"],
      isPromo: false,
      createdDate: "2025-01-10",
      status: "active",
      assignedContentCount: 450
    },
    {
      id: "bundle-2",
      name: "Travel Entertainment (2h)",
      hours: 2,
      price: 29,
      description: "Recommended for 2-3 hour journeys",
      contentCategories: ["movies", "series"],
      languages: ["Hindi", "English", "Tamil", "Telugu"],
      associatedPartners: ["partner-1", "partner-2"],
      regions: ["India"],
      isPromo: false,
      createdDate: "2025-01-10",
      status: "active",
      assignedContentCount: 820
    },
    {
      id: "bundle-3",
      name: "Premium Journey (5h)",
      hours: 5,
      price: 59,
      description: "For long-distance travel",
      contentCategories: ["movies", "series", "regional"],
      languages: ["Hindi", "English", "Tamil", "Telugu", "Marathi"],
      associatedPartners: ["partner-2"],
      regions: ["India"],
      isPromo: false,
      createdDate: "2025-01-10",
      status: "active",
      assignedContentCount: 1240
    }
  ],
  content: [
    {
      id: "content-1",
      title: "Short Film: City Tales",
      category: "shorts",
      durationMinutes: 15,
      language: "Hindi",
      rating: 4.5,
      bundleIds: ["bundle-1", "bundle-2"],
      region: "India",
      isFeatured: true,
      addedDate: "2025-03-01"
    },
    {
      id: "content-2",
      title: "Action Movie: Elite Strike",
      category: "movies",
      durationMinutes: 120,
      language: "Hindi",
      rating: 4.8,
      bundleIds: ["bundle-2", "bundle-3"],
      region: "India",
      isFeatured: true,
      addedDate: "2025-03-05"
    }
  ],
  selectedBundleId: null,
  loading: false,
  error: null,
  bundleFilter: "active",
  contentFilter: ""
};

const bundleSlice = createSlice({
  name: "bundle",
  initialState,
  reducers: {
    addBundle: (state, action: PayloadAction<OttBundle>) => {
      state.bundles.push(action.payload);
    },
    updateBundle: (state, action: PayloadAction<OttBundle>) => {
      const index = state.bundles.findIndex((b) => b.id === action.payload.id);
      if (index !== -1) {
        state.bundles[index] = action.payload;
      }
    },
    deleteBundle: (state, action: PayloadAction<string>) => {
      state.bundles = state.bundles.filter((b) => b.id !== action.payload);
    },
    selectBundle: (state, action: PayloadAction<string | null>) => {
      state.selectedBundleId = action.payload;
    },
    setBundleStatus: (state, action: PayloadAction<{ id: string; status: OttBundle["status"] }>) => {
      const bundle = state.bundles.find((b) => b.id === action.payload.id);
      if (bundle) {
        bundle.status = action.payload.status;
      }
    },
    addContent: (state, action: PayloadAction<OttContent>) => {
      state.content.push(action.payload);
    },
    updateContent: (state, action: PayloadAction<OttContent>) => {
      const index = state.content.findIndex((c) => c.id === action.payload.id);
      if (index !== -1) {
        state.content[index] = action.payload;
      }
    },
    deleteContent: (state, action: PayloadAction<string>) => {
      state.content = state.content.filter((c) => c.id !== action.payload);
    },
    assignContentToBundle: (state, action: PayloadAction<{ contentId: string; bundleId: string }>) => {
      const content = state.content.find((c) => c.id === action.payload.contentId);
      if (content && !content.bundleIds.includes(action.payload.bundleId)) {
        content.bundleIds.push(action.payload.bundleId);
        const bundle = state.bundles.find((b) => b.id === action.payload.bundleId);
        if (bundle) {
          bundle.assignedContentCount += 1;
        }
      }
    },
    removeContentFromBundle: (state, action: PayloadAction<{ contentId: string; bundleId: string }>) => {
      const content = state.content.find((c) => c.id === action.payload.contentId);
      if (content) {
        content.bundleIds = content.bundleIds.filter((b) => b !== action.payload.bundleId);
        const bundle = state.bundles.find((b) => b.id === action.payload.bundleId);
        if (bundle) {
          bundle.assignedContentCount = Math.max(0, bundle.assignedContentCount - 1);
        }
      }
    },
    setFeaturedContent: (state, action: PayloadAction<{ contentId: string; isFeatured: boolean }>) => {
      const content = state.content.find((c) => c.id === action.payload.contentId);
      if (content) {
        content.isFeatured = action.payload.isFeatured;
      }
    },
    setBundleFilter: (state, action: PayloadAction<BundleState["bundleFilter"]>) => {
      state.bundleFilter = action.payload;
    },
    setContentFilter: (state, action: PayloadAction<string>) => {
      state.contentFilter = action.payload;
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
  addBundle,
  updateBundle,
  deleteBundle,
  selectBundle,
  setBundleStatus,
  addContent,
  updateContent,
  deleteContent,
  assignContentToBundle,
  removeContentFromBundle,
  setFeaturedContent,
  setBundleFilter,
  setContentFilter,
  setLoading,
  setError
} = bundleSlice.actions;

export const selectBundleState = (state: { bundle: BundleState }) => state.bundle;
export const selectAllBundles = (state: { bundle: BundleState }) => {
  const { bundles, bundleFilter } = state.bundle;
  if (bundleFilter === "all") return bundles;
  return bundles.filter((b) => b.status === bundleFilter);
};
export const selectAllContent = (state: { bundle: BundleState }) => state.bundle.content;
export const selectSelectedBundle = (state: { bundle: BundleState }) => {
  if (!state.bundle.selectedBundleId) return null;
  return state.bundle.bundles.find((b) => b.id === state.bundle.selectedBundleId);
};

export default bundleSlice.reducer;
