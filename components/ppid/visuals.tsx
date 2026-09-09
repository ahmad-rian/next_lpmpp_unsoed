import Link from "next/link";
import {
  ArrowRightIcon,
  ArrowTopRightOnSquareIcon,
  HomeIcon,
  CalendarDaysIcon,
  FolderOpenIcon,
  ExclamationTriangleIcon,
  ChatBubbleLeftRightIcon,
  GlobeAltIcon,
  ArchiveBoxIcon,
  DocumentTextIcon,
  LinkIcon,
} from "@heroicons/react/24/outline";

export const PPID_TONES: Record<string, { surface: string; solid: string }> = {
  beranda: {
    surface:
      "border-red-200 bg-red-50 text-red-900 hover:bg-red-100 dark:border-red-800 dark:bg-red-950 dark:text-red-100 dark:hover:bg-red-900",
    solid:
      "border-red-700 bg-red-700 text-white dark:border-red-500 dark:bg-red-600",
  },
  "informasi-berkala": {
    surface:
      "border-blue-200 bg-blue-50 text-blue-900 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100 dark:hover:bg-blue-900",
    solid:
      "border-blue-700 bg-blue-700 text-white dark:border-blue-500 dark:bg-blue-600",
  },
  "informasi-setiap-saat": {
    surface:
      "border-teal-200 bg-teal-50 text-teal-900 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100 dark:hover:bg-teal-900",
    solid:
      "border-teal-700 bg-teal-700 text-white dark:border-teal-500 dark:bg-teal-700",
  },
  "informasi-serta-merta": {
    surface:
      "border-amber-300 bg-amber-50 text-amber-950 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100 dark:hover:bg-amber-900",
    solid:
      "border-amber-800 bg-amber-800 text-white dark:border-amber-500 dark:bg-amber-800",
  },
  "permohonan-informasi": {
    surface:
      "border-purple-200 bg-purple-50 text-purple-900 hover:bg-purple-100 dark:border-purple-800 dark:bg-purple-950 dark:text-purple-100 dark:hover:bg-purple-900",
    solid:
      "border-purple-700 bg-purple-700 text-white dark:border-purple-500 dark:bg-purple-600",
  },
  universitas: {
    surface:
      "border-indigo-200 bg-indigo-50 text-indigo-900 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-100 dark:hover:bg-indigo-900",
    solid:
      "border-indigo-700 bg-indigo-700 text-white dark:border-indigo-500 dark:bg-indigo-600",
  },
  dokumen: {
    surface:
      "border-slate-300 bg-slate-100 text-slate-900 hover:bg-slate-200 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700",
    solid:
      "border-slate-700 bg-slate-700 text-white dark:border-slate-500 dark:bg-slate-600",
  },
};
export function PpidIcon({
  slug,
  className = "h-5 w-5 shrink-0",
}: {
  slug: string;
  className?: string;
}) {
  const Icon =
    (
      {
        beranda: HomeIcon,
        "informasi-berkala": CalendarDaysIcon,
        "informasi-setiap-saat": FolderOpenIcon,
        "informasi-serta-merta": ExclamationTriangleIcon,
        "permohonan-informasi": ChatBubbleLeftRightIcon,
        universitas: GlobeAltIcon,
        dokumen: ArchiveBoxIcon,
      } as Record<string, typeof HomeIcon>
    )[slug] ?? DocumentTextIcon;
  return <Icon aria-hidden="true" className={className} />;
}
export function DestinationIcon({ href }: { href: string }) {
  const Icon = /^https?:\/\//i.test(href)
    ? ArrowTopRightOnSquareIcon
    : ArrowRightIcon;
  return <Icon aria-hidden="true" className="h-4 w-4 shrink-0" />;
}
export function PpidAction({
  href,
  children,
  tone = "informasi-berkala",
}: {
  href: string;
  children: React.ReactNode;
  tone?: string;
}) {
  const external = /^https?:\/\//i.test(href);
  return (
    <Link
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className={`inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${PPID_TONES[tone].surface}`}
    >
      {children}
      <DestinationIcon href={href} />
      {external && <span className="sr-only"> (tab baru)</span>}
    </Link>
  );
}
export function SourceBadge({
  sourceType,
}: {
  sourceType: "DOCUMENT" | "LINK";
}) {
  const isLink = sourceType === "LINK";
  const Icon = isLink ? LinkIcon : DocumentTextIcon;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isLink ? "bg-indigo-100 text-indigo-900 dark:bg-indigo-900 dark:text-indigo-100" : "bg-teal-100 text-teal-900 dark:bg-teal-900 dark:text-teal-100"}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {isLink ? "Link" : "Dokumen"}
    </span>
  );
}
