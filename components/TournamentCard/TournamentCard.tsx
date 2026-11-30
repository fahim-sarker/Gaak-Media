import Image from "next/image";
import Countdown from "@/components/Countdown/Countdown";
import CarouselDots from "@/components/CarouselDots/CarouselDots";
import type { Tournament } from "@/lib/features/tournaments/tournamentsSlice";

interface TournamentCardProps {
  tournament: Tournament;
}

export default function TournamentCard({ tournament }: TournamentCardProps) {
  return (
    <div className="flex min-w-0 flex-col">
      <article className="flex flex-col rounded-xl border border-[rgba(214,196,232,0.28)] bg-[radial-gradient(120%_70%_at_50%_100%,rgba(91,53,128,0.55)_0%,transparent_60%),linear-gradient(180deg,#21142f_0%,#1a1026_60%,#241433_100%)] px-3.5 pt-3.5 pb-4 shadow-[0_18px_40px_rgba(0,0,0,0.45)]">
        <h2 className="mt-0.5 mb-3 text-center text-[clamp(17px,2.5vw,20px)] font-bold tracking-[0.2px] text-[#f7f2fb]">
          {tournament.title}
        </h2>

        <div className="relative aspect-[1/1.02] w-full overflow-hidden rounded-[9px] bg-[#120a1a]">
          <Image
            src={tournament.image}
            alt={`${tournament.game} tournament artwork`}
            fill
            sizes="(max-width: 720px) 92vw, (max-width: 1024px) 45vw, 360px"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(13,6,22,0)_35%,rgba(19,8,30,0.35)_62%,rgba(20,8,32,0.92)_100%)]" />
          <div className="absolute inset-x-2.5 bottom-2.5">
            <Countdown durationMs={tournament.durationMs} />
          </div>
        </div>

        <a
          href={tournament.joinUrl}
          style={{ color: "#000" }}
          className="mt-3 flex min-h-9.5 items-center justify-center rounded-md border border-white/90 bg-white text-[13px] font-semibold no-underline transition-[background,transform] duration-200 hover:bg-[#efe8f7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c8a9e8] active:translate-y-px"
        >
          Join Now
        </a>
      </article>

      <CarouselDots count={4} activeIndex={0} />
    </div>
  );
}
