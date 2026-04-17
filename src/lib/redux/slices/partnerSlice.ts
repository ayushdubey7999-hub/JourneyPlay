import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface TravelPartner {
  id: string;
  name: string;
  type: "airline" | "railway" | "hotel" | "bus";
  status: "active" | "inactive" | "pending";
  email: string;
  contactPerson: string;
  revenueShare: number; // percentage
  ottBundlesAssigned: string[]; // bundle IDs
  totalTicketsSold: number;
  joinedDate: string;
  verificationStatus: "verified" | "pending" | "rejected";
}

export interface OttPlatform {
  id: string;
  name: string;
  status: "active" | "inactive";
  contentCount: number;
  supportedLanguages: string[];
  revenue: number;
  commissioning: number;
}

export interface PartnerState {
  travelPartners: TravelPartner[];
  ottPlatforms: OttPlatform[];
  selectedPartnerId: string | null;
  loading: boolean;
  error: string | null;
  filter: "all" | "active" | "pending" | "inactive";
}

const initialState: PartnerState = {
  travelPartners: [
    {
      id: "partner-1",
      name: "IndiGo Airlines",
      type: "airline",
      status: "active",
      email: "partners@indigo.in",
      contactPerson: "Rajesh Kumar",
      revenueShare: 25,
      ottBundlesAssigned: ["bundle-1", "bundle-2"],
      totalTicketsSold: 5420,
      joinedDate: "2025-01-15",
      verificationStatus: "verified"
    },
    {
      id: "partner-2",
      name: "Indian Railways",
      type: "railway",
      status: "active",
      email: "partnerships@irctc.co.in",
      contactPerson: "Priya Singh",
      revenueShare: 20,
      ottBundlesAssigned: ["bundle-1", "bundle-3"],
      totalTicketsSold: 8921,
      joinedDate: "2025-02-01",
      verificationStatus: "verified"
    }
  ],
  ottPlatforms: [
    {
      id: "ott-1",
      name: "Netflix",
      status: "active",
      contentCount: 2450,
      supportedLanguages: ["Hindi", "English", "Tamil"],
      revenue: 125000,
      commissioning: 30
    },
    {
      id: "ott-2",
      name: "ZEE5",
      status: "active",
      contentCount: 1850,
      supportedLanguages: ["Hindi", "English", "Tamil", "Telugu", "Marathi"],
      revenue: 98000,
      commissioning: 25
    }
  ],
  selectedPartnerId: null,
  loading: false,
  error: null,
  filter: "all"
};

const partnerSlice = createSlice({
  name: "partner",
  initialState,
  reducers: {
    addTravelPartner: (state, action: PayloadAction<TravelPartner>) => {
      state.travelPartners.push(action.payload);
    },
    updateTravelPartner: (state, action: PayloadAction<TravelPartner>) => {
      const index = state.travelPartners.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.travelPartners[index] = action.payload;
      }
    },
    removeTravelPartner: (state, action: PayloadAction<string>) => {
      state.travelPartners = state.travelPartners.filter((p) => p.id !== action.payload);
    },
    setPartnerStatus: (state, action: PayloadAction<{ id: string; status: TravelPartner["status"] }>) => {
      const partner = state.travelPartners.find((p) => p.id === action.payload.id);
      if (partner) {
        partner.status = action.payload.status;
      }
    },
    selectPartner: (state, action: PayloadAction<string | null>) => {
      state.selectedPartnerId = action.payload;
    },
    assignOttBundle: (state, action: PayloadAction<{ partnerId: string; bundleId: string }>) => {
      const partner = state.travelPartners.find((p) => p.id === action.payload.partnerId);
      if (partner && !partner.ottBundlesAssigned.includes(action.payload.bundleId)) {
        partner.ottBundlesAssigned.push(action.payload.bundleId);
      }
    },
    removeOttBundle: (state, action: PayloadAction<{ partnerId: string; bundleId: string }>) => {
      const partner = state.travelPartners.find((p) => p.id === action.payload.partnerId);
      if (partner) {
        partner.ottBundlesAssigned = partner.ottBundlesAssigned.filter((b) => b !== action.payload.bundleId);
      }
    },
    addOttPlatform: (state, action: PayloadAction<OttPlatform>) => {
      state.ottPlatforms.push(action.payload);
    },
    updateOttPlatform: (state, action: PayloadAction<OttPlatform>) => {
      const index = state.ottPlatforms.findIndex((p) => p.id === action.payload.id);
      if (index !== -1) {
        state.ottPlatforms[index] = action.payload;
      }
    },
    setPartnerFilter: (state, action: PayloadAction<PartnerState["filter"]>) => {
      state.filter = action.payload;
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
  addTravelPartner,
  updateTravelPartner,
  removeTravelPartner,
  setPartnerStatus,
  selectPartner,
  assignOttBundle,
  removeOttBundle,
  addOttPlatform,
  updateOttPlatform,
  setPartnerFilter,
  setLoading,
  setError
} = partnerSlice.actions;

export const selectPartnerState = (state: { partner: PartnerState }) => state.partner;
export const selectTravelPartners = (state: { partner: PartnerState }) => {
  const { travelPartners, filter } = state.partner;
  if (filter === "all") return travelPartners;
  return travelPartners.filter((p) => p.status === filter);
};
export const selectOttPlatforms = (state: { partner: PartnerState }) => state.partner.ottPlatforms;
export const selectSelectedPartner = (state: { partner: PartnerState }) => {
  if (!state.partner.selectedPartnerId) return null;
  return state.partner.travelPartners.find((p) => p.id === state.partner.selectedPartnerId);
};

export default partnerSlice.reducer;
