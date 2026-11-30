import TournamentList from "@/components/TournamentList/TournamentList";

export default function Home() {
  return (
    <main className="flex min-h-svh w-full items-start justify-center px-[clamp(14px,4vw,32px)] pt-[clamp(24px,5vw,64px)] pb-14">
      <TournamentList />
    </main>
  );
}
