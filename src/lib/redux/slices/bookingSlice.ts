import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface BookingItem {
  id: string;
  journeyId: string;
  packId: string;
  offeringId: string;
  journeyDuration: number;
  packDuration: number;
  selectedLanguage: string;
  totalPrice: number;
  bookingDate: string;
  watchTimeRemaining: number;
}

export interface BookingState {
  selectedJourneyId: string | null;
  selectedPackId: string | null;
  selectedOfferingId: string | null;
  selectedLanguage: string;
  bookings: BookingItem[];
  currentBooking: Partial<BookingItem> | null;
}

const initialState: BookingState = {
  selectedJourneyId: null,
  selectedPackId: null,
  selectedOfferingId: null,
  selectedLanguage: "Hindi",
  bookings: [],
  currentBooking: null
};

const bookingSlice = createSlice({
  name: "booking",
  initialState,
  reducers: {
    selectJourney(state, action: PayloadAction<string>) {
      state.selectedJourneyId = action.payload;
      state.currentBooking = { ...state.currentBooking, journeyId: action.payload };
    },
    selectPack(state, action: PayloadAction<string>) {
      state.selectedPackId = action.payload;
      state.currentBooking = { ...state.currentBooking, packId: action.payload };
    },
    selectOffering(state, action: PayloadAction<string>) {
      state.selectedOfferingId = action.payload;
      state.currentBooking = { ...state.currentBooking, offeringId: action.payload };
    },
    setBookingLanguage(state, action: PayloadAction<string>) {
      state.selectedLanguage = action.payload;
      state.currentBooking = { ...state.currentBooking, selectedLanguage: action.payload };
    },
    addBooking(state, action: PayloadAction<BookingItem>) {
      state.bookings.push(action.payload);
    },
    clearCurrentBooking(state) {
      state.selectedJourneyId = null;
      state.selectedPackId = null;
      state.selectedOfferingId = null;
      state.currentBooking = null;
    },
    hydrateBookings(state, action: PayloadAction<BookingState>) {
      return action.payload;
    }
  }
});

export const { selectJourney, selectPack, selectOffering, setBookingLanguage, addBooking, clearCurrentBooking, hydrateBookings } = bookingSlice.actions;
export const bookingReducer = bookingSlice.reducer;
export const selectBooking = (state: { booking: BookingState }) => state.booking;
