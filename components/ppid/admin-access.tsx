"use client";
import { createContext, useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
const PpidPermissions = createContext<string[]>([]);
export function usePpidPermissions() {
  return useContext(PpidPermissions);
}
export function PpidAdminAccess({
  permissions,
  children,
}: {
  permissions: string[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  return (
    <PpidPermissions.Provider value={permissions}>
      <nav
        aria-label="Pengelolaan PPID"
        className="mx-auto flex max-w-7xl flex-wrap gap-3 px-4 pt-6"
      >
        {[
          { href: "/admin/ppid", label: "Dokumen PPID" },
          { href: "/admin/ppid/halaman", label: "Halaman PPID" },
          { href: "/ppid", label: "Lihat situs PPID" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            className={`rounded-lg px-4 py-2 text-sm ${pathname === link.href ? "bg-primary text-primary-foreground" : "bg-default-100"}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      {children}
    </PpidPermissions.Provider>
  );
}
