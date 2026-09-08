import { isDocumentYear, isPpidCategory, isSafePpidUrl } from "./ppid";

export const DOCUMENT_TYPES = ["SPMI", "AUDIT", "REGULATION", "PPID"] as const;
export type DocumentKind = (typeof DOCUMENT_TYPES)[number];
export function isDocumentType(value: unknown): value is DocumentKind {
  return (
    typeof value === "string" && DOCUMENT_TYPES.some((type) => type === value)
  );
}
export function documentPermission(type: DocumentKind, action: string) {
  return `${type === "PPID" ? "ppid" : "spmi-documents"}.${action}`;
}
export function validateDocument(
  data: Record<string, unknown>,
  type: DocumentKind,
): string | null {
  if (
    typeof data.title !== "string" ||
    !data.title.trim() ||
    data.title.length > 191
  )
    return "Judul dokumen wajib diisi (maksimal 191 karakter)";
  if (
    typeof data.fileName !== "string" ||
    !data.fileName.trim() ||
    data.fileName.length > 191 ||
    !isSafePpidUrl(data.fileUrl)
  )
    return "Nama file atau URL dokumen tidak valid";
  if (data.description != null && typeof data.description !== "string")
    return "Deskripsi tidak valid";
  if (typeof data.isActive !== "boolean") return "Status dokumen tidak valid";
  if (
    typeof data.order !== "number" ||
    !Number.isSafeInteger(data.order) ||
    data.order < 0 ||
    data.order > 2147483647
  )
    return "Urutan harus berupa bilangan bulat positif atau nol";
  if (
    data.fileSize != null &&
    (typeof data.fileSize !== "number" ||
      !Number.isSafeInteger(data.fileSize) ||
      data.fileSize < 0 ||
      data.fileSize > 2147483647)
  )
    return "Ukuran file tidak valid";
  if (data.year != null && !isDocumentYear(data.year))
    return "Tahun harus berupa empat digit (1900–9999)";
  if (
    data.ppidCategory != null &&
    (type !== "PPID" || !isPpidCategory(data.ppidCategory))
  )
    return "Kategori PPID tidak valid untuk tipe dokumen ini";
  return null;
}
