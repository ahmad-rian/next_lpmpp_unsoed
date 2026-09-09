"use client";
import { createContext, useContext } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRightIcon, FolderOpenIcon } from "@heroicons/react/24/outline";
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
          { href: "/admin/ppid", label: "Informasi PPID" },
          { href: "/ppid", label: "Lihat situs PPID" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={pathname === link.href ? "page" : undefined}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold ${pathname === link.href ? "border-blue-700 bg-blue-700 text-white" : "border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100"}`}
          >
            {link.href === "/ppid" ? (
              <ArrowRightIcon aria-hidden="true" className="h-4 w-4" />
            ) : (
              <FolderOpenIcon aria-hidden="true" className="h-4 w-4" />
            )}
            {link.label}
          </Link>
        ))}
      </nav>
      {children}
    </PpidPermissions.Provider>
  );
}
