"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import { Input } from "@heroui/input";
import { Switch } from "@heroui/switch";
import { RichTextEditor } from "@/components/rich-text-editor";
import { PpidContent } from "@/components/ppid/page-content";
import { usePpidPermissions } from "@/components/ppid/admin-access";
import { PPID_SECTIONS, type PpidPageContent } from "@/lib/ppid";

export default function PpidPagesAdmin() {
  const canUpdate = usePpidPermissions().includes("ppid.update");
  const [slug, setSlug] = useState<string>("beranda");
  const [page, setPage] = useState<PpidPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [preview, setPreview] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setPage(null);
    setError("");
    setNotice("");
    setDirty(false);
    setPreview(false);
    fetch(`/api/admin/ppid/${slug}`, { signal: controller.signal })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);
        return data;
      })
      .then((data) =>
        setPage(
          data ?? {
            slug,
            title: PPID_SECTIONS.find((section) => section.slug === slug)!
              .title,
            content: "",
            links: [],
            isPublished: false,
          },
        ),
      )
      .catch((error) => {
        if (error.name !== "AbortError")
          setError(error.message || "Halaman gagal dimuat.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [slug, attempt]);
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  function edit(values: Partial<PpidPageContent>) {
    if (page) {
      setPage({ ...page, ...values });
      setDirty(true);
      setNotice("");
    }
  }
  async function save() {
    if (!page) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch(`/api/admin/ppid/${slug}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(page),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Halaman gagal disimpan.");
      setPage(data);
      setDirty(false);
      setNotice(
        data.isPublished
          ? "Halaman disimpan dan diterbitkan."
          : "Draft disimpan. Isi halaman tidak ditampilkan ke publik.",
      );
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Halaman gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }
  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
      <h1 className="text-3xl font-bold">Manajemen Halaman PPID</h1>
      <p className="text-default-500">
        Isi profil tim, SK, kontak, dan prosedur dari data resmi LPMPP. Tautan
        layanan langsung dapat ditambahkan setelah diverifikasi.
      </p>
      <label className="block space-y-2">
        <span>Halaman</span>
        <select
          aria-label="Pilih halaman PPID"
          value={slug}
          disabled={saving}
          onChange={(event) => {
            if (
              dirty &&
              !window.confirm(
                "Perubahan belum disimpan. Pindah halaman dan abaikan perubahan?",
              )
            )
              return;
            setSlug(event.target.value);
          }}
          className="block w-full rounded-xl border border-default-300 bg-content1 p-3"
        >
          {PPID_SECTIONS.map((section) => (
            <option key={section.slug} value={section.slug}>
              {section.title}
            </option>
          ))}
        </select>
      </label>
      {error && (
        <div role="alert" className="space-y-2 text-danger">
          <p>{error}</p>
          {!page && (
            <Button onPress={() => setAttempt((value) => value + 1)}>
              Coba lagi
            </Button>
          )}
        </div>
      )}
      {notice && (
        <p role="status" className="text-success">
          {notice}
        </p>
      )}
      {loading ? (
        <p role="status">Memuat halaman…</p>
      ) : (
        page && (
          <div className="space-y-5 rounded-2xl border border-default-200 bg-content1 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Switch
                isSelected={page.isPublished}
                isDisabled={!canUpdate || saving}
                onValueChange={(isPublished) => edit({ isPublished })}
              >
                Terbitkan halaman
              </Switch>
              <Button variant="flat" onPress={() => setPreview(!preview)}>
                {preview ? "Kembali ke editor" : "Pratinjau"}
              </Button>
            </div>
            {preview ? (
              <section aria-label="Pratinjau halaman" className="space-y-5">
                <p className="text-sm text-default-500">
                  Pratinjau isi · {page.isPublished ? "Terbit" : "Draft"}
                  {dirty ? " · Belum disimpan" : ""}
                </p>
                <h2 className="text-2xl font-bold">{page.title}</h2>
                <PpidContent page={page} />
              </section>
            ) : (
              <>
                <Input
                  label="Judul halaman"
                  isRequired
                  maxLength={191}
                  value={page.title}
                  isDisabled={!canUpdate || saving}
                  onValueChange={(title) => edit({ title })}
                />
                <div className="space-y-2">
                  <h2 className="font-medium">Isi informasi</h2>
                  <RichTextEditor
                    key={slug}
                    value={page.content}
                    onChange={(content) => edit({ content })}
                    disabled={!canUpdate || saving}
                  />
                </div>
                <section className="space-y-3">
                  <h2 className="font-medium">Tautan tambahan</h2>
                  <p className="text-sm text-default-500">
                    Gunakan alamat https:// atau path halaman situs seperti
                    /tentang-kami.
                  </p>
                  {page.links.map((link, index) => (
                    <div
                      key={index}
                      className="flex flex-col gap-2 sm:flex-row"
                    >
                      <Input
                        label={`Label tautan ${index + 1}`}
                        value={link.label}
                        isDisabled={!canUpdate || saving}
                        onValueChange={(label) =>
                          edit({
                            links: page.links.map((item, i) =>
                              i === index ? { ...item, label } : item,
                            ),
                          })
                        }
                      />
                      <Input
                        label={`URL tautan ${index + 1}`}
                        value={link.url}
                        isDisabled={!canUpdate || saving}
                        onValueChange={(url) =>
                          edit({
                            links: page.links.map((item, i) =>
                              i === index ? { ...item, url } : item,
                            ),
                          })
                        }
                      />
                      <Button
                        color="danger"
                        variant="flat"
                        isDisabled={!canUpdate || saving}
                        aria-label={`Hapus tautan ${index + 1}`}
                        onPress={() =>
                          edit({
                            links: page.links.filter((_, i) => i !== index),
                          })
                        }
                      >
                        Hapus
                      </Button>
                    </div>
                  ))}
                  <Button
                    variant="flat"
                    isDisabled={!canUpdate || saving || page.links.length >= 30}
                    onPress={() =>
                      edit({ links: [...page.links, { label: "", url: "" }] })
                    }
                  >
                    Tambah tautan
                  </Button>
                </section>
              </>
            )}
            {canUpdate && (
              <Button
                color="primary"
                isLoading={saving}
                isDisabled={!page.title.trim() || !dirty}
                onPress={save}
              >
                Simpan perubahan
              </Button>
            )}
          </div>
        )
      )}
    </div>
  );
}
