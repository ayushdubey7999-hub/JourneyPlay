import { configureStore } from "@reduxjs/toolkit";

import { bookingReducer } from "@/lib/redux/slices/bookingSlice";
import { journeyReducer } from "@/lib/redux/slices/journeySlice";
import { languageReducer } from "@/lib/redux/slices/languageSlice";
import { ottPackReducer } from "@/lib/redux/slices/ottPackSlice";
import { userReducer } from "@/lib/redux/slices/userSlice";
import { videoReducer } from "@/lib/redux/slices/videoSlice";
import { watchTimeReducer } from "@/lib/redux/slices/watchTimeSlice";
import partnerReducer from "@/lib/redux/slices/partnerSlice";
import bundleReducer from "@/lib/redux/slices/bundleSlice";
import analyticsReducer from "@/lib/redux/slices/analyticsSlice";
import sessionReducer from "@/lib/redux/slices/sessionSlice";
import billingReducer from "@/lib/redux/slices/billingSlice";

export const store = configureStore({
  reducer: {
    user: userReducer,
    language: languageReducer,
    journey: journeyReducer,
    watchTime: watchTimeReducer,
    video: videoReducer,
    booking: bookingReducer,
    ottPack: ottPackReducer,
    partner: partnerReducer,
    bundle: bundleReducer,
    analytics: analyticsReducer,
    session: sessionReducer,
    billing: billingReducer
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
