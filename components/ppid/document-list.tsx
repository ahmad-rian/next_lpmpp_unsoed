"use client";

import { useEffect, useState } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import { PPID_CATEGORIES, type PpidCategory } from "@/lib/ppid";

interface PpidDocument {
  id: string;
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string;
  ppidCategory: PpidCategory | null;
  year: number | null;
}
export function PpidDocumentList({ category }: { category?: PpidCategory }) {
  const [documents, setDocuments] = useState<PpidDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [year, setYear] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    setSearch("");
    setYear("");
    const params = new URLSearchParams({ type: "PPID" });
    if (category) params.set("ppidCategory", category);
    fetch(`/api/documents?${params}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error("Dokumen gagal dimuat.");
        return response.json();
      })
      .then(setDocuments)
      .catch((error) => {
        if (error.name !== "AbortError")
          setError("Dokumen gagal dimuat. Silakan coba lagi.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [category, attempt]);
  const years = Array.from(
    new Set(documents.flatMap((doc) => (doc.year ? [doc.year] : []))),
  ).sort((a, b) => b - a);
  const filtered = documents.filter(
    (doc) =>
      (!year || String(doc.year) === year) &&
      `${doc.title} ${doc.description ?? ""} ${doc.fileName}`
        .toLocaleLowerCase("id")
        .includes(search.toLocaleLowerCase("id")),
  );
  return (
    <section
      aria-label="Dokumen PPID"
      className="space-y-5 rounded-2xl border border-default-200 bg-content1 p-5 md:p-8"
    >
      <h2 className="text-xl font-semibold">
        {category === "SETIAP_SAAT"
          ? "DIP dan Dokumen Pendukung"
          : "Dokumen PPID"}
      </h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          aria-label="Cari dokumen PPID"
          placeholder="Cari judul atau deskripsi dokumen…"
          value={search}
          onValueChange={setSearch}
          className="sm:max-w-lg"
        />
        <label className="flex items-center gap-2 text-sm">
          Tahun
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="rounded-lg border border-default-300 bg-content1 p-2"
          >
            <option value="">Semua tahun</option>
            {years.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p role="status">Memuat dokumen…</p>
      ) : error ? (
        <div role="alert" className="space-y-3">
          <p>{error}</p>
          <Button onPress={() => setAttempt((value) => value + 1)}>
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          <p role="status" className="text-sm text-default-500">
            {filtered.length} dokumen
          </p>
          {filtered.length === 0 ? (
            <p className="py-6 text-default-500">
              {search || year
                ? "Tidak ada dokumen yang sesuai dengan pencarian."
                : "Belum ada dokumen PPID pada bagian ini."}
            </p>
          ) : (
            <ul className="space-y-3">
              {filtered.map((doc) => (
                <li
                  key={doc.id}
                  className="flex flex-col gap-4 rounded-xl border border-default-200 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <h3 className="font-semibold break-words">{doc.title}</h3>
                    {doc.description && (
                      <p className="text-sm text-default-600 whitespace-pre-line">
                        {doc.description}
                      </p>
                    )}
                    <p className="text-xs text-default-500 break-all">
                      {doc.fileName}
                      {doc.year ? ` · ${doc.year}` : ""}
                      {!category && doc.ppidCategory
                        ? ` · ${PPID_CATEGORIES[doc.ppidCategory]}`
                        : ""}
                    </p>
                  </div>
                  <Button
                    as="a"
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    color="danger"
                    variant="flat"
                    className="shrink-0"
                    aria-label={`Unduh ${doc.title}`}
                  >
                    Unduh dokumen
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
