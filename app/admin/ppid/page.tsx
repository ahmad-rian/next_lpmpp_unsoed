"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/button";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from "@heroui/modal";
import { Input, Textarea } from "@heroui/input";
import { Switch } from "@heroui/switch";
import {
  PlusIcon,
  PencilSquareIcon,
  TrashIcon,
  ArrowTopRightOnSquareIcon,
  LinkIcon,
  DocumentTextIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { DocumentUpload } from "@/components/document-upload";
import { usePpidPermissions } from "@/components/ppid/admin-access";
import { SourceBadge } from "@/components/ppid/visuals";
import {
  PPID_CATEGORIES,
  isSafePpidUrl,
  type PpidInformation,
} from "@/lib/ppid";

const emptyForm = () => ({
  id: "",
  title: "",
  description: "",
  sourceType: "DOCUMENT" as "DOCUMENT" | "LINK",
  documentUrl: "",
  fileName: "",
  fileSize: null as number | null,
  linkUrl: "",
  ppidCategory: "",
  year: "",
  order: "0",
  isActive: true,
});
const selectStyle =
  "w-full rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-slate-900";

export default function PpidAdminPage() {
  const permissions = usePpidPermissions();
  const [items, setItems] = useState<PpidInformation[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  const [source, setSource] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [open, setOpen] = useState(false);
  const [deleting, setDeleting] = useState<PpidInformation | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const busy = saving || uploading;
  async function refresh() {
    setLoading(true);
    setListError("");
    try {
      const response = await fetch(
        "/api/documents?type=PPID&includeInactive=true",
      );
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Informasi gagal dimuat.");
      setItems(data);
    } catch (error) {
      setListError(
        error instanceof Error ? error.message : "Informasi gagal dimuat.",
      );
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  function edit(item?: PpidInformation) {
    setForm(
      item
        ? {
            id: item.id,
            title: item.title,
            description: item.description ?? "",
            sourceType: item.sourceType ?? "DOCUMENT",
            documentUrl: item.sourceType === "LINK" ? "" : item.fileUrl,
            linkUrl: item.sourceType === "LINK" ? item.fileUrl : "",
            fileName: item.sourceType === "LINK" ? "" : item.fileName,
            fileSize: item.sourceType === "LINK" ? null : item.fileSize,
            ppidCategory: item.ppidCategory ?? "",
            year: item.year?.toString() ?? "",
            order: String(item.order),
            isActive: item.isActive,
          }
        : { ...emptyForm(), order: String(items.length) },
    );
    setFormError("");
    setNotice("");
    setOpen(true);
  }
  async function save() {
    setSaving(true);
    setFormError("");
    try {
      const response = await fetch("/api/documents", {
        method: form.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: form.id || undefined,
          type: "PPID",
          title: form.title.trim(),
          description: form.description,
          sourceType: form.sourceType,
          fileUrl:
            form.sourceType === "LINK" ? form.linkUrl.trim() : form.documentUrl,
          fileName: form.sourceType === "LINK" ? "" : form.fileName,
          fileSize: form.sourceType === "LINK" ? null : form.fileSize,
          ppidCategory: form.ppidCategory || null,
          year: form.year ? Number(form.year) : null,
          order: Number(form.order),
          isActive: form.isActive,
        }),
      });
      const data = await response.json();
      if (!response.ok)
        throw new Error(data.error || "Informasi gagal disimpan.");
      setOpen(false);
      setNotice("Informasi berhasil disimpan.");
      await refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Informasi gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  }
  async function remove() {
    if (!deleting) return;
    setSaving(true);
    setFormError("");
    try {
      const response = await fetch(
        `/api/documents?id=${encodeURIComponent(deleting.id)}`,
        { method: "DELETE" },
      );
      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Informasi gagal dihapus.",
        );
      setDeleting(null);
      setNotice("Informasi berhasil dihapus.");
      await refresh();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Informasi gagal dihapus.",
      );
    } finally {
      setSaving(false);
    }
  }
  const years = Array.from(
    new Set(items.flatMap((item) => (item.year ? [item.year] : []))),
  ).sort((a, b) => b - a);
  const filtered = items.filter(
    (item) =>
      (!category ||
        (category === "uncategorized"
          ? !item.ppidCategory
          : item.ppidCategory === category)) &&
      (!year || String(item.year) === year) &&
      (!source || (item.sourceType ?? "DOCUMENT") === source) &&
      `${item.title} ${item.description ?? ""} ${item.fileName} ${item.sourceType === "LINK" ? item.fileUrl : ""}`
        .toLocaleLowerCase("id")
        .includes(search.toLocaleLowerCase("id")),
  );
  const sourceValid =
    form.sourceType === "LINK"
      ? isSafePpidUrl(form.linkUrl.trim()) &&
        /^https?:\/\//i.test(form.linkUrl.trim())
      : !!form.documentUrl && !!form.fileName;
  function actions(item: PpidInformation) {
    return (
      <div className="flex flex-wrap gap-2">
        {isSafePpidUrl(item.fileUrl) && (
          <a
            href={item.fileUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Buka ${item.title} (tab baru)`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2 text-sm font-semibold text-indigo-900 dark:border-indigo-700 dark:bg-indigo-950 dark:text-indigo-100"
          >
            <ArrowTopRightOnSquareIcon aria-hidden="true" className="h-4 w-4" />
            Buka
          </a>
        )}
        <Button
          size="sm"
          color="primary"
          variant="flat"
          startContent={
            <PencilSquareIcon aria-hidden="true" className="h-4 w-4" />
          }
          aria-label={`Edit ${item.title}`}
          isDisabled={!permissions.includes("ppid.update")}
          onPress={() => edit(item)}
        >
          Edit
        </Button>
        <Button
          size="sm"
          color="danger"
          variant="flat"
          startContent={<TrashIcon aria-hidden="true" className="h-4 w-4" />}
          aria-label={`Hapus ${item.title}`}
          isDisabled={!permissions.includes("ppid.delete")}
          onPress={() => {
            setDeleting(item);
            setFormError("");
          }}
        >
          Hapus
        </Button>
      </div>
    );
  }
  function details(item: PpidInformation) {
    return (
      <div className="min-w-0 space-y-1.5">
        <h2 className="font-semibold break-words">{item.title}</h2>
        {item.description && (
          <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
            {item.description}
          </p>
        )}
        <p className="break-all text-xs text-slate-500 dark:text-slate-400">
          {item.sourceType === "LINK" ? item.fileUrl : item.fileName}
        </p>
      </div>
    );
  }
  function status(item: PpidInformation) {
    return (
      <span
        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${item.isActive ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" : "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200"}`}
      >
        {item.isActive ? "Aktif" : "Nonaktif"}
      </span>
    );
  }
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold">Manajemen Informasi PPID</h1>
          <p className="text-slate-600 dark:text-slate-300">
            Kelola informasi publik berupa link website atau dokumen.
          </p>
        </div>
        <Button
          color="primary"
          startContent={<PlusIcon aria-hidden="true" className="h-5 w-5" />}
          isDisabled={!permissions.includes("ppid.create")}
          onPress={() => edit()}
        >
          Tambah informasi
        </Button>
      </header>
      <section
        aria-label="Ringkasan informasi"
        className="grid grid-cols-3 gap-3"
      >
        {[
          {
            label: "Total informasi",
            value: items.length,
            style:
              "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-100",
          },
          {
            label: "Link",
            value: items.filter((item) => item.sourceType === "LINK").length,
            style:
              "border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-800 dark:bg-indigo-950 dark:text-indigo-100",
          },
          {
            label: "Dokumen",
            value: items.filter((item) => item.sourceType !== "LINK").length,
            style:
              "border-teal-200 bg-teal-50 text-teal-900 dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className={`rounded-2xl border p-4 ${stat.style}`}
          >
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="text-sm">{stat.label}</p>
          </div>
        ))}
      </section>
      {notice && (
        <p
          role="status"
          className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100"
        >
          {notice}
        </p>
      )}
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-content1 p-4 md:p-6 dark:border-slate-700">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            label="Cari informasi"
            placeholder="Judul atau deskripsi…"
            variant="bordered"
            value={search}
            onValueChange={setSearch}
          />
          <label className="space-y-1 text-sm">
            <span>Kategori</span>
            <select
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={selectStyle}
            >
              <option value="">Semua kategori</option>
              <option value="uncategorized">Belum dikategorikan</option>
              {Object.entries(PPID_CATEGORIES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span>Tahun</span>
            <select
              value={year}
              onChange={(event) => setYear(event.target.value)}
              className={selectStyle}
            >
              <option value="">Semua tahun</option>
              {years.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm">
            <span>Jenis sumber</span>
            <select
              value={source}
              onChange={(event) => setSource(event.target.value)}
              className={selectStyle}
            >
              <option value="">Semua sumber</option>
              <option value="LINK">Link</option>
              <option value="DOCUMENT">Dokumen</option>
            </select>
          </label>
        </div>
        {listError ? (
          <div role="alert" className="space-y-3">
            <p className="text-danger">{listError}</p>
            <Button
              color="primary"
              startContent={<ArrowPathIcon className="h-4 w-4" />}
              onPress={refresh}
            >
              Coba lagi
            </Button>
          </div>
        ) : loading ? (
          <p role="status">Memuat informasi…</p>
        ) : filtered.length === 0 ? (
          <p
            role="status"
            className="py-8 text-center text-slate-600 dark:text-slate-300"
          >
            Belum ada informasi yang sesuai.
          </p>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">
                  Daftar link dan dokumen PPID
                </caption>
                <thead className="border-b border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  <tr>
                    {[
                      "Informasi",
                      "Sumber",
                      "Kategori / Tahun",
                      "Status",
                      "Urutan",
                      "Aksi",
                    ].map((label) => (
                      <th key={label} scope="col" className="px-3 py-3">
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b border-slate-100 last:border-0 dark:border-slate-800"
                    >
                      <td className="max-w-sm px-3 py-4">{details(item)}</td>
                      <td className="px-3 py-4">
                        <SourceBadge
                          sourceType={item.sourceType ?? "DOCUMENT"}
                        />
                      </td>
                      <td className="px-3 py-4">
                        {item.ppidCategory
                          ? PPID_CATEGORIES[item.ppidCategory]
                          : "Belum dikategorikan"}
                        <p className="mt-1 text-slate-500 dark:text-slate-400">
                          {item.year ?? "Tanpa tahun"}
                        </p>
                      </td>
                      <td className="px-3 py-4">{status(item)}</td>
                      <td className="px-3 py-4">{item.order}</td>
                      <td className="px-3 py-4">{actions(item)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <ul className="space-y-4 md:hidden">
              {filtered.map((item) => (
                <li
                  key={item.id}
                  className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700"
                >
                  <div className="flex items-center justify-between gap-2">
                    <SourceBadge sourceType={item.sourceType ?? "DOCUMENT"} />
                    {status(item)}
                  </div>
                  {details(item)}
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {item.ppidCategory
                      ? PPID_CATEGORIES[item.ppidCategory]
                      : "Belum dikategorikan"}{" "}
                    · {item.year ?? "Tanpa tahun"} · Urutan {item.order}
                  </p>
                  {actions(item)}
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
      <Modal
        isOpen={open}
        onClose={() => {
          if (!busy) setOpen(false);
        }}
        size="2xl"
        scrollBehavior="inside"
        isDismissable={!busy}
        isKeyboardDismissDisabled={busy}
        hideCloseButton={busy}
      >
        <ModalContent>
          <ModalHeader>
            {form.id ? "Edit informasi PPID" : "Tambah informasi PPID"}
          </ModalHeader>
          <ModalBody>
            {formError && (
              <p role="alert" className="text-danger">
                {formError}
              </p>
            )}
            <fieldset disabled={busy} className="space-y-5">
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-semibold">
                  Sumber informasi
                </legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["DOCUMENT", "LINK"] as const).map((value) => {
                    const Icon = value === "LINK" ? LinkIcon : DocumentTextIcon;
                    return (
                      <label
                        key={value}
                        className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 ${form.sourceType === value ? "border-blue-600 bg-blue-50 text-blue-900 dark:bg-blue-950 dark:text-blue-100" : "border-slate-300 dark:border-slate-600"}`}
                      >
                        <input
                          type="radio"
                          name="ppid-source"
                          value={value}
                          checked={form.sourceType === value}
                          onChange={() =>
                            setForm((current) => ({
                              ...current,
                              sourceType: value,
                            }))
                          }
                          className="accent-blue-700"
                        />
                        <Icon aria-hidden="true" className="h-5 w-5" />
                        <span className="font-semibold">
                          {value === "LINK" ? "Link" : "Dokumen"}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              <Input
                label="Judul informasi"
                value={form.title}
                maxLength={191}
                isRequired
                onValueChange={(title) =>
                  setForm((current) => ({ ...current, title }))
                }
              />
              <Textarea
                label="Deskripsi"
                value={form.description}
                onValueChange={(description) =>
                  setForm((current) => ({ ...current, description }))
                }
              />
              {form.sourceType === "LINK" ? (
                <Input
                  label="URL tautan"
                  placeholder="https://…"
                  type="url"
                  value={form.linkUrl}
                  isRequired
                  description="Masukkan alamat lengkap website tujuan."
                  onValueChange={(linkUrl) =>
                    setForm((current) => ({ ...current, linkUrl }))
                  }
                />
              ) : (
                <DocumentUpload
                  key={form.id || "new"}
                  label="File dokumen"
                  value={form.documentUrl}
                  onUploadingChange={setUploading}
                  onChange={(documentUrl, fileName, fileSize) =>
                    setForm((current) => ({
                      ...current,
                      documentUrl,
                      fileName,
                      fileSize,
                    }))
                  }
                />
              )}
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2 text-sm">
                  <span>Kategori informasi</span>
                  <select
                    value={form.ppidCategory}
                    onChange={(event) =>
                      setForm((current) => ({
                        ...current,
                        ppidCategory: event.target.value,
                      }))
                    }
                    className={selectStyle}
                  >
                    <option value="">Belum dikategorikan</option>
                    {Object.entries(PPID_CATEGORIES).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
                <Input
                  label="Tahun (opsional)"
                  type="number"
                  min={1900}
                  max={9999}
                  value={form.year}
                  onValueChange={(year) =>
                    setForm((current) => ({ ...current, year }))
                  }
                />
              </div>
              <Input
                label="Urutan"
                type="number"
                min={0}
                value={form.order}
                onValueChange={(order) =>
                  setForm((current) => ({ ...current, order }))
                }
              />
              <Switch
                isSelected={form.isActive}
                onValueChange={(isActive) =>
                  setForm((current) => ({ ...current, isActive }))
                }
              >
                Tampilkan di situs publik
              </Switch>
            </fieldset>
          </ModalBody>
          <ModalFooter>
            <Button
              color="default"
              variant="bordered"
              isDisabled={busy}
              onPress={() => setOpen(false)}
            >
              Batal
            </Button>
            <Button
              color="primary"
              isLoading={saving}
              isDisabled={busy || !form.title.trim() || !sourceValid}
              onPress={save}
            >
              Simpan informasi
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
      <Modal
        isOpen={!!deleting}
        onClose={() => {
          if (!saving) setDeleting(null);
        }}
        isDismissable={!saving}
        hideCloseButton={saving}
        isKeyboardDismissDisabled={saving}
      >
        <ModalContent>
          <ModalHeader>Hapus informasi?</ModalHeader>
          <ModalBody>
            {formError && (
              <p role="alert" className="text-danger">
                {formError}
              </p>
            )}
            <p>
              Hapus <strong>{deleting?.title}</strong> dari daftar PPID?
            </p>
          </ModalBody>
          <ModalFooter>
            <Button
              variant="bordered"
              isDisabled={saving}
              onPress={() => setDeleting(null)}
            >
              Batal
            </Button>
            <Button color="danger" isLoading={saving} onPress={remove}>
              Hapus informasi
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
