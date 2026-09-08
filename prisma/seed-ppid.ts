import { PrismaClient } from "@prisma/client";
import { PPID_SECTIONS } from "../lib/ppid";

const prisma = new PrismaClient();
async function main() {
  await prisma.$transaction(async (tx) => {
    for (const action of ["view", "create", "update", "delete"]) {
      const permission = await tx.permission.upsert({
        where: { name: `ppid.${action}` },
        create: {
          name: `ppid.${action}`,
          displayName: `${action} PPID`,
          module: "ppid",
        },
        update: {},
      });
      const grants = await tx.rolePermission.findMany({
        where: { permission: { name: `spmi-documents.${action}` } },
        select: { roleId: true },
      });
      await tx.rolePermission.createMany({
        data: grants.map((grant) => ({
          roleId: grant.roleId,
          permissionId: permission.id,
        })),
        skipDuplicates: true,
      });
    }
    for (const section of PPID_SECTIONS) {
      await tx.ppidPage.upsert({
        where: { slug: section.slug },
        create: {
          slug: section.slug,
          title: section.title,
          content: "",
          links: [],
          isPublished: false,
        },
        update: {},
      });
    }
  });
  console.log(
    "Halaman draft dan izin PPID siap. Konten serta izin lama dipertahankan.",
  );
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
