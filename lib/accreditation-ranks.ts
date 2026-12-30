/**
 * Single source of truth for study program accreditation statuses.
 * Legacy ranks stay readable because existing decrees keep using them until
 * they expire, but they are no longer offered for new data.
 */
type RankChipColor = "success" | "primary" | "warning" | "secondary" | "default";

export interface AccreditationRankInfo {
  readonly key: string;
  readonly label: string;
  readonly fullLabel: string;
  readonly color: string;
  readonly chipColor: RankChipColor;
  readonly isLegacy: boolean;
}

// Type alias, not interface: recharts data needs an implicit index signature.
export type RankCount = {
  rank: string;
  name: string;
  value: number;
  color: string;
};

const FALLBACK_COLOR = "#6b7280";

export const ACCREDITATION_RANKS: readonly AccreditationRankInfo[] = [
  { key: "UNGGUL", label: "TERAKREDITASI UNGGUL", fullLabel: "Terakreditasi Unggul", color: "#16a34a", chipColor: "success", isLegacy: false },
  { key: "TERAKREDITASI_PERTAMA", label: "TERAKREDITASI PERTAMA", fullLabel: "Terakreditasi Pertama", color: "#2563eb", chipColor: "primary", isLegacy: false },
  { key: "TERAKREDITASI_SEMENTARA", label: "TERAKREDITASI SEMENTARA", fullLabel: "Terakreditasi Sementara", color: "#ea580c", chipColor: "warning", isLegacy: false },
  { key: "PROGRAM_STUDI_BARU", label: "PROGRAM STUDI BARU", fullLabel: "Program Studi Baru (Memenuhi Persyaratan Minimum Akreditasi)", color: "#7c3aed", chipColor: "secondary", isLegacy: false },
  { key: "BAIK_SEKALI", label: "BAIK SEKALI", fullLabel: "Baik Sekali", color: "#0891b2", chipColor: "primary", isLegacy: true },
  { key: "BAIK", label: "BAIK", fullLabel: "Baik", color: "#ca8a04", chipColor: "warning", isLegacy: true },
  { key: "TERAKREDITASI", label: "TERAKREDITASI", fullLabel: "Terakreditasi", color: FALLBACK_COLOR, chipColor: "default", isLegacy: true },
  { key: "A", label: "A", fullLabel: "A", color: "#65a30d", chipColor: "success", isLegacy: true },
  { key: "B", label: "B", fullLabel: "B", color: "#db2777", chipColor: "primary", isLegacy: true },
  { key: "C", label: "C", fullLabel: "C", color: "#92400e", chipColor: "warning", isLegacy: true },
];

const findRank = (rank: string | null | undefined) =>
  ACCREDITATION_RANKS.find(({ key }) => key === rank);

/** Short name for charts, chips and tables. */
export const getRankLabel = (rank: string | null | undefined): string =>
  findRank(rank)?.label ?? (rank || "-");

/** Official name for forms, cards and exports. */
export const getRankFullLabel = (rank: string | null | undefined): string =>
  findRank(rank)?.fullLabel ?? (rank || "-");

export const getRankChipColor = (rank: string | null | undefined): RankChipColor =>
  findRank(rank)?.chipColor ?? "default";

/** Current statuses, plus the edited program's own legacy rank if it has one. */
export const getRankOptions = (currentRank?: string | null): AccreditationRankInfo[] =>
  ACCREDITATION_RANKS.filter(({ key, isLegacy }) => !isLegacy || key === currentRank);

export const matchesRankSearch = (rank: string | null | undefined, query: string): boolean => {
  if (!rank) return false;
  const needle = query.trim().toLowerCase();
  return [getRankLabel(rank), getRankFullLabel(rank)].some((text) =>
    text.toLowerCase().includes(needle),
  );
};

/** Programs per status. Unused legacy ranks are left out. */
export const countRanks = (items: readonly { rank: string | null }[]): RankCount[] =>
  ACCREDITATION_RANKS.map(({ key, label, color, isLegacy }) => ({
    rank: key,
    name: label,
    value: items.filter(({ rank }) => rank === key).length,
    color,
    isLegacy,
  }))
    .filter(({ value, isLegacy }) => !isLegacy || value > 0)
    .map(({ rank, name, value, color }) => ({ rank, name, value, color }));
