"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PPID_SECTIONS, ppidHref } from "@/lib/ppid";

export function PpidNavigation() {
  const pathname = usePathname();
  const links = [
    ...PPID_SECTIONS.map((section) => ({
      label: section.slug === "beranda" ? "Beranda PPID" : section.title,
      href: ppidHref(section.slug),
    })),
    { label: "Arsip Dokumen", href: "/ppid/dokumen" },
  ];
  const current = links.find((link) => link.href === pathname);
  return (
    <div className="space-y-5">
      <nav
        aria-label="Breadcrumb"
        className="flex flex-wrap gap-2 text-sm text-default-500"
      >
        <Link href="/">Beranda</Link>
        <span aria-hidden="true">/</span>
        <Link
          href="/ppid"
          aria-current={pathname === "/ppid" ? "page" : undefined}
        >
          PPID
        </Link>
        {pathname !== "/ppid" && (
          <>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{current?.label}</span>
          </>
        )}
      </nav>
      <nav aria-label="Navigasi PPID" className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            className={`rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline focus-visible:outline-2 ${pathname === link.href ? "bg-red-600 text-white" : "bg-default-100 hover:bg-default-200"}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
