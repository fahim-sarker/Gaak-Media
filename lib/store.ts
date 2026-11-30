import { configureStore } from "@reduxjs/toolkit";
import tournamentsReducer from "@/lib/features/tournaments/tournamentsSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      tournaments: tournamentsReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
