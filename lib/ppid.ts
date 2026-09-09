export const PPID_CATEGORIES = {
  PROFIL: "Profil / SK",
  BERKALA: "Informasi Berkala",
  SETIAP_SAAT: "Informasi Setiap Saat",
  SERTA_MERTA: "Informasi Serta Merta",
  PERMOHONAN: "Permohonan Informasi",
  PENGADUAN: "Pengaduan",
} as const;

export type PpidCategory = keyof typeof PPID_CATEGORIES;
export interface PpidLink {
  label: string;
  url: string;
}
export interface PpidPageContent {
  slug: string;
  title: string;
  content: string;
  links: PpidLink[];
  isPublished: boolean;
  updatedAt?: string;
}

export const PPID_SECTIONS = [
  {
    slug: "beranda",
    title: "PPID Pelaksana LPMPP",
    category: "PROFIL",
    description:
      "Profil, tugas, struktur tim, dan kontak layanan informasi LPMPP.",
  },
  {
    slug: "informasi-berkala",
    title: "Informasi Berkala",
    category: "BERKALA",
    description:
      "Profil lembaga, pimpinan, LHKPN, akreditasi, dan ringkasan kegiatan.",
  },
  {
    slug: "informasi-setiap-saat",
    title: "Informasi Setiap Saat",
    category: "SETIAP_SAAT",
    description:
      "Daftar Informasi Publik (DIP) dan dokumen pendukung yang tersedia setiap saat.",
  },
  {
    slug: "informasi-serta-merta",
    title: "Informasi Serta Merta",
    category: "SERTA_MERTA",
    description: "Pengumuman mendesak dan informasi keselamatan.",
  },
  {
    slug: "permohonan-informasi",
    title: "Permohonan Informasi Publik",
    category: "PERMOHONAN",
    description:
      "Prosedur dan akses layanan permohonan informasi resmi Unsoed.",
  },
  {
    slug: "pengaduan",
    title: "Pengaduan",
    category: "PENGADUAN",
    description:
      "Tata cara pengaduan penyalahgunaan wewenang atau pelanggaran.",
  },
] as const;

export function ppidHref(slug: string) {
  return slug === "beranda" ? "/ppid" : `/ppid/${slug}`;
}
export function getPpidSection(slug: string) {
  return PPID_SECTIONS.find((section) => section.slug === slug);
}

export const PPID_REFERENCE_LINKS: Record<string, PpidLink[]> = {
  beranda: [
    { label: "Website Unsoed", url: "https://unsoed.ac.id" },
    { label: "PPID Unsoed", url: "https://ppid.unsoed.ac.id/" },
  ],
  "informasi-berkala": [
    { label: "Profil LPMPP", url: "/tentang-kami" },
    { label: "Pimpinan Lembaga", url: "/pimpinan-lembaga" },
    {
      label: "Akreditasi Perguruan Tinggi",
      url: "/akreditasi/perguruan-tinggi",
    },
    { label: "Program Unggulan", url: "/program-unggulan" },
    { label: "Berita dan Kegiatan", url: "/berita" },
  ],
  "informasi-serta-merta": [
    { label: "Petunjuk Keselamatan Gedung LPMPP", url: "/safety-briefing" },
  ],
  "permohonan-informasi": [
    {
      label: "Mekanisme Permohonan Informasi Unsoed",
      url: "https://ppid.unsoed.ac.id/mekanisme-permohonan-informasi-publik/",
    },
    { label: "Portal Layanan PPID Unsoed", url: "https://ppid.unsoed.ac.id/" },
  ],
  pengaduan: [
    {
      label: "Portal PPID Unsoed — Pengaduan dan Aspirasi",
      url: "https://ppid.unsoed.ac.id/",
    },
  ],
};

// Only same-origin paths and HTTP(S) links; reject protocol-relative URLs and controls.
export function isSafePpidUrl(value: unknown): value is string {
  if (
    typeof value !== "string" ||
    !value ||
    /[\s\\\u0000-\u001f\u007f]/.test(value)
  )
    return false;
  if (value.startsWith("/") && !value.startsWith("//")) return true;
  try {
    const url = new URL(value);
    return (
      ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}
export function isPpidCategory(value: unknown): value is PpidCategory {
  return (
    typeof value === "string" &&
    Object.prototype.hasOwnProperty.call(PPID_CATEGORIES, value)
  );
}
export function isDocumentYear(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 1900 &&
    value <= 9999
  );
}
// Navigation is separate from persisted page slugs: retain the old Pengaduan page.
export const PPID_MENU = [
  ...PPID_SECTIONS.filter((section) => section.slug !== "pengaduan").map(
    (section) => ({
      slug: section.slug,
      title: section.slug === "beranda" ? "Beranda PPID" : section.title,
      description: section.description,
      href: ppidHref(section.slug),
    }),
  ),
  {
    slug: "universitas",
    title: "PPID Universitas",
    description:
      "Kunjungi portal informasi publik Universitas Jenderal Soedirman.",
    href: "https://ppid.unsoed.ac.id/",
  },
];

export interface PpidInformation {
  id: string;
  type: string;
  sourceType: "DOCUMENT" | "LINK";
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: number | null;
  ppidCategory: PpidCategory | null;
  year: number | null;
  order: number;
  isActive: boolean;
}
