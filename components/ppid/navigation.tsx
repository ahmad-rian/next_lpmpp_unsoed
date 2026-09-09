"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PpidIcon, DestinationIcon, PPID_TONES } from "./visuals";
import { PPID_MENU, getPpidSection } from "@/lib/ppid";

export function PpidNavigation() {
  const pathname = usePathname();
  const links = [
    ...PPID_MENU.map((item) => ({
      label: item.title,
      href: item.href,
      slug: item.slug,
    })),
    { label: "Arsip Informasi", href: "/ppid/dokumen", slug: "dokumen" },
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
            <span aria-current="page">
              {current?.label ??
                getPpidSection(pathname.split("/").pop() ?? "")?.title}
            </span>
          </>
        )}
      </nav>
      <nav aria-label="Navigasi PPID" className="flex flex-wrap gap-2">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            target={link.slug === "universitas" ? "_blank" : undefined}
            rel={
              link.slug === "universitas" ? "noopener noreferrer" : undefined
            }
            aria-current={pathname === link.href ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${pathname === link.href ? PPID_TONES[link.slug].solid : PPID_TONES[link.slug].surface}`}
          >
            <PpidIcon slug={link.slug} />
            {link.label}
            <DestinationIcon href={link.href} />
            {link.slug === "universitas" && (
              <span className="sr-only"> (tab baru)</span>
            )}
          </Link>
        ))}
      </nav>
    </div>
  );
}
