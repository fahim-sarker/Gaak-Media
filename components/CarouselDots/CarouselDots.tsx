interface CarouselDotsProps {
  count: number;
  activeIndex?: number;
  className?: string;
}

export default function CarouselDots({
  count,
  activeIndex = 0,
  className,
}: CarouselDotsProps) {
  return (
    <div
      className={`mt-3 flex h-1.5 items-center justify-center gap-1.5 ${className ?? ""}`}
      aria-hidden="true"
    >
      {Array.from({ length: count }, (_, index) => (
        <span
          key={index}
          className={`block h-1 rounded-full ${
            index === activeIndex ? "w-4 bg-white" : "w-1 bg-white/[0.28]"
          }`}
        />
      ))}
    </div>
  );
}
