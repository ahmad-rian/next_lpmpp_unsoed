"use client";

import { useEffect, useState } from "react";
import { Input } from "@heroui/input";
import { Button } from "@heroui/button";
import {
  ArrowTopRightOnSquareIcon,
  DocumentTextIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {
  PPID_CATEGORIES,
  isSafePpidUrl,
  type PpidCategory,
  type PpidInformation,
} from "@/lib/ppid";
import { SourceBadge } from "./visuals";

export function PpidInformationCard({
  item,
  showCategory = false,
}: {
  item: PpidInformation;
  showCategory?: boolean;
}) {
  const isLink = item.sourceType === "LINK";
  const Icon = isLink ? ArrowTopRightOnSquareIcon : DocumentTextIcon;
  return (
    <li className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900">
      <div className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <SourceBadge sourceType={isLink ? "LINK" : "DOCUMENT"} />
          {item.year && (
            <span className="text-sm text-slate-600 dark:text-slate-300">
              {item.year}
            </span>
          )}
          {showCategory && item.ppidCategory && (
            <span className="text-xs text-slate-600 dark:text-slate-300">
              {PPID_CATEGORIES[item.ppidCategory]}
            </span>
          )}
        </div>
        <h3 className="break-words text-lg font-semibold text-slate-900 dark:text-slate-100">
          {item.title}
        </h3>
        {item.description && (
          <p className="whitespace-pre-line break-words text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {item.description}
          </p>
        )}
      </div>
      {isSafePpidUrl(item.fileUrl) && (
        <a
          href={item.fileUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${isLink ? "Buka tautan" : "Buka dokumen"}: ${item.title} (tab baru)`}
          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 ${isLink ? "bg-indigo-700 hover:bg-indigo-800 dark:bg-indigo-600" : "bg-teal-700 hover:bg-teal-800 dark:bg-teal-700"}`}
        >
          <Icon aria-hidden="true" className="h-5 w-5" />
          {isLink ? "Buka tautan" : "Buka dokumen"}
        </a>
      )}
    </li>
  );
}
export function PpidDocumentList({ category }: { category?: PpidCategory }) {
  const [documents, setDocuments] = useState<PpidInformation[]>([]);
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
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setDocuments)
      .catch((error) => {
        if (error.name !== "AbortError")
          setError("Informasi gagal dimuat. Silakan coba lagi.");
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
      `${doc.title} ${doc.description ?? ""}`
        .toLocaleLowerCase("id")
        .includes(search.toLocaleLowerCase("id")),
  );
  return (
    <section
      aria-label="Informasi PPID"
      className="space-y-5 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:p-8 dark:border-slate-700 dark:bg-slate-950"
    >
      <h2 className="text-xl font-semibold">
        {category === "SETIAP_SAAT"
          ? "DIP dan Informasi Pendukung"
          : "Informasi PPID"}
      </h2>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          aria-label="Cari informasi PPID"
          placeholder="Cari judul atau deskripsi informasi…"
          value={search}
          onValueChange={setSearch}
          variant="bordered"
          className="sm:max-w-lg"
        />
        <label className="flex items-center gap-2 text-sm">
          Tahun
          <select
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="rounded-xl border border-slate-300 bg-white p-3 dark:border-slate-600 dark:bg-slate-900"
          >
            <option value="">Semua tahun</option>
            {years.map((value) => (
              <option key={value}>{value}</option>
            ))}
          </select>
        </label>
      </div>
      {loading ? (
        <p role="status">Memuat informasi…</p>
      ) : error ? (
        <div role="alert" className="space-y-3">
          <p>{error}</p>
          <Button
            color="primary"
            startContent={<ArrowPathIcon className="h-4 w-4" />}
            onPress={() => setAttempt((value) => value + 1)}
          >
            Coba lagi
          </Button>
        </div>
      ) : (
        <>
          <p
            role="status"
            className="text-sm text-slate-600 dark:text-slate-300"
          >
            {filtered.length} informasi
          </p>
          {filtered.length === 0 ? (
            <p className="py-6 text-slate-600 dark:text-slate-300">
              {search || year
                ? "Tidak ada informasi yang sesuai dengan pencarian."
                : "Belum ada informasi pada bagian ini."}
            </p>
          ) : (
            <ul className="space-y-4">
              {filtered.map((item) => (
                <PpidInformationCard
                  key={item.id}
                  item={item}
                  showCategory={!category}
                />
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}
