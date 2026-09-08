import { NextResponse } from "next/server";
import { requirePermission } from "@/lib/auth-helpers";
import { getUserPermissions } from "@/lib/authorization";
import { PpidAdminAccess } from "@/components/ppid/admin-access";

export default async function PpidAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const guard = await requirePermission("ppid.view");
  if (guard instanceof NextResponse)
    return (
      <p role="alert" className="p-8">
        Anda tidak memiliki akses pengelolaan PPID.
      </p>
    );
  const permissions = await getUserPermissions(guard.session.user.id);
  return (
    <PpidAdminAccess permissions={permissions}>{children}</PpidAdminAccess>
  );
}
