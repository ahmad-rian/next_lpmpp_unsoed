"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import Link from "next/link";
import { SafeHtml } from "@/components/safe-html";
import {
  getPpidSection,
  isSafePpidUrl,
  PPID_REFERENCE_LINKS,
  PPID_SECTIONS,
  ppidHref,
  type PpidPageContent,
} from "@/lib/ppid";
import { PpidDocumentList } from "./document-list";

export function PpidContent({ page }: { page: PpidPageContent }) {
  return (
    <div className="space-y-5">
      <SafeHtml
        html={page.content}
        className="prose dark:prose-invert max-w-none break-words"
      />
      {page.links.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {page.links
            .filter((link) => isSafePpidUrl(link.url))
            .map((link, index) => (
              <li key={`${link.url}-${index}`}>
                <a
                  href={link.url}
                  className="inline-block rounded-lg border border-default-300 px-4 py-3 text-red-600 underline-offset-4 hover:underline dark:text-red-400"
                  target={link.url.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                >
                  {link.label}
                </a>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}
export function PpidPublicPage({ slug }: { slug: string }) {
  const section = getPpidSection(slug)!;
  const [page, setPage] = useState<PpidPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPage(null);
    setError("");
    fetch(`/api/ppid/${slug}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then(setPage)
      .catch((error) => {
        if (error.name !== "AbortError")
          setError("Informasi PPID gagal dimuat.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug, attempt]);
  return (
    <div className="space-y-8">
      <header className="space-y-3">
        <p className="text-sm font-medium uppercase tracking-wider text-red-600 dark:text-red-400">
          Layanan Informasi Publik · LPMPP Unsoed
        </p>
        <h1 className="text-3xl font-bold md:text-4xl">
          {page?.title ?? section.title}
        </h1>
        <p className="max-w-3xl text-default-600">{section.description}</p>
      </header>
      <section
        aria-label="Informasi layanan"
        className="space-y-5 rounded-2xl border border-default-200 bg-content1 p-5 md:p-8"
      >
        {loading ? (
          <p role="status">Memuat informasi…</p>
        ) : error ? (
          <div role="alert" className="space-y-3">
            <p>{error}</p>
            <Button onPress={() => setAttempt((value) => value + 1)}>
              Coba lagi
            </Button>
          </div>
        ) : page ? (
          <>
            <PpidContent page={page} />
            {page.updatedAt && (
              <p className="text-xs text-default-500">
                Diperbarui{" "}
                {new Date(page.updatedAt).toLocaleDateString("id-ID")}
              </p>
            )}
          </>
        ) : (
          <p className="text-default-500">Informasi belum tersedia.</p>
        )}
        {(PPID_REFERENCE_LINKS[slug]?.length ?? 0) > 0 && (
          <div className="space-y-3 border-t border-default-200 pt-5">
            <h2 className="font-semibold">Tautan terkait</h2>
            <ul className="flex flex-wrap gap-3">
              {PPID_REFERENCE_LINKS[slug].map((link) => (
                <li key={link.url}>
                  <Link
                    href={link.url}
                    target={link.url.startsWith("http") ? "_blank" : undefined}
                    rel="noopener noreferrer"
                    className="inline-block rounded-lg bg-default-100 px-4 py-3 text-sm hover:text-red-600 focus-visible:outline focus-visible:outline-2"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
      {slug === "beranda" && (
        <section
          aria-label="Submenu PPID"
          className="grid gap-4 sm:grid-cols-2"
        >
          {PPID_SECTIONS.slice(1).map((item) => (
            <Link
              key={item.slug}
              href={ppidHref(item.slug)}
              className="space-y-2 rounded-2xl border border-default-200 bg-content1 p-6 transition-colors hover:border-red-500 focus-visible:outline focus-visible:outline-2"
            >
              <h2 className="text-lg font-semibold">
                {item.title} <span aria-hidden="true">→</span>
              </h2>
              <p className="text-sm text-default-500">{item.description}</p>
            </Link>
          ))}
        </section>
      )}
      <PpidDocumentList category={section.category} />
    </div>
  );
}
