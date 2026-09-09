import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/auth-helpers";
import {
  isDocumentType,
  isDocumentSource,
  documentPermission,
  validateDocument,
} from "@/lib/document-validation";
import { isDocumentYear, isPpidCategory } from "@/lib/ppid";

const badRequest = (error: string) =>
  NextResponse.json({ error }, { status: 400 });
const notFound = () =>
  NextResponse.json({ error: "Dokumen tidak ditemukan" }, { status: 404 });
function failure(error: unknown) {
  console.error("Document request failed", error);
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  )
    return notFound();
  return NextResponse.json(
    { error: "Operasi dokumen gagal. Silakan coba lagi." },
    { status: 500 },
  );
}
async function body(request: Request): Promise<Record<string, unknown> | null> {
  const value = await request.json().catch(() => null);
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : null;
}

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const type = params.get("type");
    const category = params.get("ppidCategory");
    const year = params.get("year");
    const sourceType = params.get("sourceType");
    if (
      sourceType !== null &&
      (type !== "PPID" || !isDocumentSource(sourceType))
    )
      return badRequest("Filter sumber tidak valid");
    const includeInactive = params.get("includeInactive");
    if (type !== null && !isDocumentType(type))
      return badRequest("Tipe dokumen tidak valid");
    if (
      category !== null &&
      (type !== "PPID" ||
        (category !== "uncategorized" && !isPpidCategory(category)))
    )
      return badRequest("Kategori PPID tidak valid");
    if (
      year !== null &&
      (!/^\d{4}$/.test(year) || !isDocumentYear(Number(year)))
    )
      return badRequest("Tahun tidak valid");
    if (
      includeInactive !== null &&
      !["true", "false"].includes(includeInactive)
    )
      return badRequest("Filter status tidak valid");
    if (includeInactive === "true") {
      if (!isDocumentType(type))
        return badRequest("Tipe dokumen wajib untuk akses admin");
      const guard = await requirePermission(documentPermission(type, "view"));
      if (guard instanceof NextResponse) return guard;
    }
    const where: Prisma.DocumentWhereInput = {
      ...(type && isDocumentType(type) ? { type } : {}),
      ...(includeInactive !== "true" ? { isActive: true } : {}),
      ...(category === "uncategorized"
        ? { ppidCategory: null }
        : isPpidCategory(category)
          ? { ppidCategory: category }
          : {}),
      ...(year !== null ? { year: Number(year) } : {}),
      ...(isDocumentSource(sourceType) ? { sourceType } : {}),
    };
    return NextResponse.json(
      await prisma.document.findMany({
        where,
        orderBy: [{ order: "asc" }, { createdAt: "desc" }, { id: "asc" }],
      }),
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return failure(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const data = await body(request);
    if (!data || !isDocumentType(data.type))
      return badRequest("Tipe dokumen tidak valid");
    const guard = await requirePermission(
      documentPermission(data.type, "create"),
    );
    if (guard instanceof NextResponse) return guard;
    const values = {
      ...data,
      sourceType: data.sourceType === undefined ? "DOCUMENT" : data.sourceType,
      order: data.order ?? 0,
      isActive: data.isActive ?? true,
    };
    const error = validateDocument(values, data.type);
    if (error) return badRequest(error);
    const document = await prisma.document.create({
      data: {
        type: data.type,
        sourceType: values.sourceType as "DOCUMENT" | "LINK",
        title: (data.title as string).trim(),
        description: (data.description as string | null) ?? null,
        fileUrl: data.fileUrl as string,
        fileName: values.sourceType === "LINK" ? "" : (data.fileName as string),
        fileSize:
          values.sourceType === "LINK"
            ? null
            : ((data.fileSize as number | null) ?? null),
        order: values.order as number,
        isActive: values.isActive as boolean,
        ppidCategory: isPpidCategory(data.ppidCategory)
          ? data.ppidCategory
          : null,
        year: (data.year as number | null) ?? null,
      },
    });
    return NextResponse.json(document);
  } catch (error) {
    return failure(error);
  }
}

export async function PUT(request: NextRequest) {
  try {
    const data = await body(request);
    if (!data || typeof data.id !== "string" || !data.id)
      return badRequest("ID dokumen wajib diisi");
    const existing = await prisma.document.findUnique({
      where: { id: data.id },
    });
    if (!existing) return notFound();
    const guard = await requirePermission(
      documentPermission(existing.type, "update"),
    );
    if (guard instanceof NextResponse) return guard;
    const type = data.type ?? existing.type;
    if (!isDocumentType(type)) return badRequest("Tipe dokumen tidak valid");
    if (type !== existing.type) {
      const targetGuard = await requirePermission(
        documentPermission(type, "update"),
      );
      if (targetGuard instanceof NextResponse) return targetGuard;
    }
    const merged = {
      ...existing,
      ...data,
      sourceType:
        data.sourceType === undefined
          ? (existing.sourceType ?? "DOCUMENT")
          : data.sourceType,
      type,
      ppidCategory:
        type === "PPID"
          ? data.ppidCategory === undefined
            ? existing.ppidCategory
            : data.ppidCategory
          : null,
    };
    if (
      merged.sourceType !== (existing.sourceType ?? "DOCUMENT") &&
      (typeof data.fileUrl !== "string" ||
        (merged.sourceType === "DOCUMENT" && typeof data.fileName !== "string"))
    )
      return badRequest("Isi sumber baru saat mengganti Link / Dokumen");
    if (type !== "PPID" && data.ppidCategory != null)
      return badRequest("Kategori hanya untuk dokumen PPID");
    const error = validateDocument(merged, type);
    if (error) return badRequest(error);
    const document = await prisma.document.update({
      // Include the authorized source type so a concurrent type change cannot bypass permissions.
      where: { id: existing.id, type: existing.type },
      data: {
        type,
        sourceType: merged.sourceType as "DOCUMENT" | "LINK",
        title: (merged.title as string).trim(),
        description: merged.description as string | null,
        fileUrl: merged.fileUrl as string,
        fileName:
          merged.sourceType === "LINK" ? "" : (merged.fileName as string),
        fileSize:
          merged.sourceType === "LINK"
            ? null
            : (merged.fileSize as number | null),
        order: merged.order as number,
        isActive: merged.isActive as boolean,
        ppidCategory:
          merged.ppidCategory as Prisma.DocumentUpdateInput["ppidCategory"],
        year: merged.year as number | null,
      },
    });
    return NextResponse.json(document);
  } catch (error) {
    return failure(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get("id");
    if (!id) return badRequest("ID dokumen wajib diisi");
    const document = await prisma.document.findUnique({ where: { id } });
    if (!document) return notFound();
    const guard = await requirePermission(
      documentPermission(document.type, "delete"),
    );
    if (guard instanceof NextResponse) return guard;
    await prisma.document.delete({ where: { id, type: document.type } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return failure(error);
  }
}
