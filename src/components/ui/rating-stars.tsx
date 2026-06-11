/** Compact star rating. Uses ★/☆ so it renders without an icon dependency. */
export function RatingStars({
  rating,
  showValue = true,
  size = "sm",
}: {
  rating: number;
  showValue?: boolean;
  size?: "sm" | "md";
}) {
  const rounded = Math.round(rating);
  const textSize = size === "md" ? "text-base" : "text-sm";
  return (
    <span className={`inline-flex items-center gap-1.5 ${textSize}`}>
      <span className="text-warning tracking-tight" aria-hidden>
        {"★".repeat(rounded)}
        <span className="text-border-strong">{"★".repeat(5 - rounded)}</span>
      </span>
      {showValue && (
        <span className="font-semibold text-foreground tabular-nums">
          {rating.toFixed(1)}
        </span>
      )}
      <span className="sr-only">{rating.toFixed(1)} out of 5 stars</span>
    </span>
  );
}
