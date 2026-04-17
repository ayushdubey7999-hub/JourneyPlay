"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Provider } from "react-redux";

import { hydrateLanguageState } from "@/lib/redux/slices/languageSlice";
import { hydrateWatchTime } from "@/lib/redux/slices/watchTimeSlice";
import { store } from "@/lib/redux/store";

type AppStateContextValue = {
  authToken: string | null;
  setAuthToken: (token: string | null) => void;
  revision: number;
  refresh: () => void;
};

const AppStateContext = createContext<AppStateContextValue | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [authToken, setAuthTokenState] = useState<string | null>(null);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    const value = window.localStorage.getItem("journeyplay.auth.token");
    if (value) {
      setAuthTokenState(value);
    }

    const storedWatchTime = window.localStorage.getItem("journeyplay.watch-time");
    if (storedWatchTime) {
      try {
        store.dispatch(hydrateWatchTime(JSON.parse(storedWatchTime)));
      } catch {
        window.localStorage.removeItem("journeyplay.watch-time");
      }
    }

    const storedLanguage = window.localStorage.getItem("journeyplay.language");
    if (storedLanguage) {
      try {
        store.dispatch(hydrateLanguageState(JSON.parse(storedLanguage)));
      } catch {
        window.localStorage.removeItem("journeyplay.language");
      }
    }

    const unsubscribe = store.subscribe(() => {
      const state = store.getState();
      window.localStorage.setItem("journeyplay.watch-time", JSON.stringify(state.watchTime));
      window.localStorage.setItem("journeyplay.language", JSON.stringify(state.language));
    });

    return () => unsubscribe();
  }, []);

  const setAuthToken = useCallback((token: string | null) => {
    setAuthTokenState(token);
    if (token) {
      window.localStorage.setItem("journeyplay.auth.token", token);
    } else {
      window.localStorage.removeItem("journeyplay.auth.token");
    }
  }, []);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  const value = useMemo(
    () => ({
      authToken,
      setAuthToken,
      revision,
      refresh
    }),
    [authToken, refresh, revision, setAuthToken]
  );

  return (
    <Provider store={store}>
      <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
    </Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) {
    throw new Error("useAppState must be used within AppStateProvider");
  }

  return context;
}
