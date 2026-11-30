"use client";

import TournamentCard from "@/components/TournamentCard/TournamentCard";
import { useAppSelector } from "@/lib/hooks";
import { selectTournaments } from "@/lib/features/tournaments/tournamentsSlice";

export default function TournamentList() {
  const tournaments = useAppSelector(selectTournaments);

  return (
    <section
      className="mx-auto grid w-full max-w-105 grid-cols-1 gap-5.5 md:max-w-215 md:grid-cols-2 md:gap-6 lg:max-w-280 lg:grid-cols-3 lg:gap-7"
      aria-label="E-sport tournaments"
    >
      {tournaments.map(tournament => (
        <TournamentCard key={tournament.id} tournament={tournament} />
      ))}
    </section>
  );
}
