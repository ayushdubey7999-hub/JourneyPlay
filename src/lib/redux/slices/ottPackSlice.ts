import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface OttPack {
  id: string;
  name: string;
  hours: number;
  price: number;
  description: string;
  badge: string;
  recommended: boolean;
  languages: string[];
  platforms: string[];
}

export interface OttPackState {
  packs: OttPack[];
  selectedPackId: string | null;
  recommendedPackId: string | null;
}

const initialState: OttPackState = {
  packs: [
    {
      id: "pack-1h",
      name: "1 Hour Pack",
      hours: 1,
      price: 19,
      description: "Quick watch on short journeys",
      badge: "Quick",
      recommended: false,
      languages: ["Hindi", "English", "Tamil", "Telugu"],
      platforms: ["Netflix", "Prime", "Hotstar"]
    },
    {
      id: "pack-2h",
      name: "2 Hour Pack",
      hours: 2,
      price: 29,
      description: "Perfect for medium journeys",
      badge: "Popular",
      recommended: true,
      languages: ["Hindi", "English", "Tamil", "Telugu"],
      platforms: ["Netflix", "Prime", "Hotstar", "Sony LIV"]
    },
    {
      id: "pack-5h",
      name: "5 Hour Pack",
      hours: 5,
      price: 59,
      description: "Binge-watch on long trips",
      badge: "Best Value",
      recommended: false,
      languages: ["Hindi", "English", "Tamil", "Telugu", "Kannada"],
      platforms: ["Netflix", "Prime", "Hotstar", "Sony LIV", "ZEE5"]
    },
    {
      id: "pack-full",
      name: "Full Journey Pack",
      hours: 12,
      price: 99,
      description: "All-day entertainment pass",
      badge: "Ultimate",
      recommended: false,
      languages: ["Hindi", "English", "Tamil", "Telugu", "Kannada", "Marathi"],
      platforms: ["Netflix", "Prime", "Hotstar", "Sony LIV", "ZEE5", "Voot"]
    }
  ],
  selectedPackId: "pack-2h",
  recommendedPackId: "pack-2h"
};

const ottPackSlice = createSlice({
  name: "ottPack",
  initialState,
  reducers: {
    selectPack(state, action: PayloadAction<string>) {
      state.selectedPackId = action.payload;
    },
    setRecommendedPack(state, action: PayloadAction<string>) {
      state.recommendedPackId = action.payload;
    }
  }
});

export const { selectPack, setRecommendedPack } = ottPackSlice.actions;
export const ottPackReducer = ottPackSlice.reducer;
export const selectOttPack = (state: { ottPack: OttPackState }) => state.ottPack;
