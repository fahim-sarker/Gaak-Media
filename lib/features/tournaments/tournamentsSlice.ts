import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export interface Tournament {
  id: string;
  title: string;
  game: string;
  image: string;
  durationMs: number;
  joinUrl: string;
}

export interface TournamentsState {
  items: Tournament[];
}

const duration = (
  days: number,
  hours: number,
  minutes: number,
  seconds: number
) => ((days * 24 + hours) * 60 * 60 + minutes * 60 + seconds) * 1000;

const initialState: TournamentsState = {
  items: [
    {
      id: "battle-royale",
      title: "E-sport Tournaments",
      game: "Battle Royale",
      image: "/images/pubg.jpg",
      durationMs: duration(2, 14, 22, 5),
      joinUrl: "#join-battle-royale",
    },
    {
      id: "knight-clash",
      title: "E-sport Tournaments",
      game: "Knight Clash",
      image: "/images/knight.jpg",
      durationMs: duration(5, 6, 12, 45),
      joinUrl: "#join-knight-clash",
    },
    {
      id: "mobile-legends",
      title: "E-sport Tournaments",
      game: "Mobile Legends",
      image: "/images/mlbb.jpg",
      durationMs: duration(3, 8, 50, 30),
      joinUrl: "#join-mobile-legends",
    },
  ],
};

const tournamentsSlice = createSlice({
  name: "tournaments",
  initialState,
  reducers: {
    setTournaments(state, action: PayloadAction<Tournament[]>) {
      state.items = action.payload;
    },
  },
});

export const { setTournaments } = tournamentsSlice.actions;
export const selectTournaments = (state: { tournaments: TournamentsState }) =>
  state.tournaments.items;

export default tournamentsSlice.reducer;
