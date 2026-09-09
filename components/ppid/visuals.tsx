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

const PPID_RED_TONE = {
  surface:
    "border-red-200 bg-red-50 text-red-900 hover:bg-red-100 dark:border-red-900 dark:bg-red-950/40 dark:text-red-100 dark:hover:bg-red-950/70",
  solid:
    "border-red-600 bg-red-600 text-white hover:bg-red-700 dark:border-red-500 dark:bg-red-600 dark:hover:bg-red-700",
};

export const PPID_TONES: Record<string, { surface: string; solid: string }> = {
  beranda: PPID_RED_TONE,
  "informasi-berkala": PPID_RED_TONE,
  "informasi-setiap-saat": PPID_RED_TONE,
  "informasi-serta-merta": PPID_RED_TONE,
  "permohonan-informasi": PPID_RED_TONE,
  universitas: PPID_RED_TONE,
  dokumen: PPID_RED_TONE,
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${isLink ? "bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-200" : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200"}`}
    >
      <Icon aria-hidden="true" className="h-3.5 w-3.5" />
      {isLink ? "Link" : "Dokumen"}
    </span>
  );
}
