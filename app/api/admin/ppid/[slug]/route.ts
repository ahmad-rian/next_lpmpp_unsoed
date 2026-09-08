import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth-helpers";
import { getPpidSection, validatePpidPage } from "@/lib/ppid";

type Context = { params: Promise<{ slug: string }> };
export async function GET(_request: Request, context: Context) {
  const guard = await requirePermission("ppid.view");
  if (guard instanceof NextResponse) return guard;
  const { slug } = await context.params;
  if (!getPpidSection(slug))
    return NextResponse.json(
      { error: "Halaman tidak ditemukan" },
      { status: 404 },
    );
  try {
    return NextResponse.json(
      await prisma.ppidPage.findUnique({ where: { slug } }),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("PPID admin read failed", error);
    return NextResponse.json(
      { error: "Halaman gagal dimuat" },
      { status: 500 },
    );
  }
}
export async function PUT(request: Request, context: Context) {
  const guard = await requirePermission("ppid.update");
  if (guard instanceof NextResponse) return guard;
  const { slug } = await context.params;
  if (!getPpidSection(slug))
    return NextResponse.json(
      { error: "Halaman tidak ditemukan" },
      { status: 404 },
    );
  const data: unknown = await request.json().catch(() => null);
  if (!validatePpidPage(data))
    return NextResponse.json(
      { error: "Judul, isi, status, atau tautan tidak valid" },
      { status: 400 },
    );
  const content = {
    title: data.title.trim(),
    content: data.content,
    links: data.links.map((link) => ({
      label: link.label.trim(),
      url: link.url,
    })),
    isPublished: data.isPublished,
  };
  try {
    // Fixed pages are configuration slots; creating a missing slot is also an update.
    return NextResponse.json(
      await prisma.ppidPage.upsert({
        where: { slug },
        create: { slug, ...content },
        update: content,
      }),
    );
  } catch (error) {
    console.error("PPID admin save failed", error);
    return NextResponse.json(
      { error: "Halaman gagal disimpan" },
      { status: 500 },
    );
  }
}
