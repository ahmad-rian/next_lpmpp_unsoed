import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getPpidSection } from "@/lib/ppid";

export const dynamic = "force-dynamic";
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  if (!getPpidSection(slug))
    return NextResponse.json(
      { error: "Halaman tidak ditemukan" },
      { status: 404 },
    );
  try {
    const page = await prisma.ppidPage.findFirst({
      where: { slug, isPublished: true },
    });
    return NextResponse.json(page, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("PPID page read failed", error);
    return NextResponse.json(
      { error: "Informasi PPID gagal dimuat" },
      { status: 500 },
    );
  }
}
