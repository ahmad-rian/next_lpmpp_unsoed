import { ACCREDITATION_RANKS, countRanks } from "@/lib/accreditation-ranks";

interface AccreditationRankSummaryProps {
  items: readonly { rank: string | null }[];
}

const CURRENT_RANKS = ACCREDITATION_RANKS.filter(({ isLegacy }) => !isLegacy);

export function AccreditationRankSummary({ items }: AccreditationRankSummaryProps) {
  const counts = countRanks(items);
  const currentCards = CURRENT_RANKS.map(({ key, fullLabel, color }) => ({
    key,
    label: fullLabel,
    color,
    value: counts.find(({ rank }) => rank === key)?.value ?? 0,
  }));
  const legacyTotal = counts
    .filter(({ rank }) => !CURRENT_RANKS.some(({ key }) => key === rank))
    .reduce((sum, { value }) => sum + value, 0);

  const cards = [
    { key: "total", label: "Total Program Studi", color: "#dc2626", value: items.length },
    ...currentCards,
    ...(legacyTotal > 0
      ? [{ key: "legacy", label: "Peringkat Lama", color: "#6b7280", value: legacyTotal }]
      : []),
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4">
      {cards.map(({ key, label, color, value }) => (
        <div
          key={key}
          className="flex flex-col justify-between gap-1 p-3 md:p-4 rounded-lg bg-content1 shadow-md border-l-4"
          style={{ borderLeftColor: color }}
        >
          <p className="text-xs md:text-sm text-default-600">{label}</p>
          <p className="text-2xl md:text-3xl font-bold text-foreground">{value}</p>
        </div>
      ))}
    </div>
  );
}
