"use client";

import React, { useEffect, useState } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
} from "@heroui/table";
import { Button } from "@heroui/button";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  useDisclosure,
} from "@heroui/modal";
import { Input, Textarea } from "@heroui/input";
import { Card, CardBody } from "@heroui/card";
import { DocumentUpload } from "@/components/document-upload";
import { Switch } from "@heroui/switch";
import { PPID_CATEGORIES, type PpidCategory } from "@/lib/ppid";
import { usePpidPermissions } from "@/components/ppid/admin-access";
import { AdminPageLayout } from "@/components/admin-page-layout";

const PencilIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10"
    />
  </svg>
);

const TrashIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
    />
  </svg>
);

const PlusIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.5v15m7.5-7.5h-15"
    />
  </svg>
);

const DocumentIcon = ({ className }: { className?: string }) => (
  <svg
    className={className}
    fill="none"
    viewBox="0 0 24 24"
    strokeWidth={1.5}
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
    />
  </svg>
);

interface Document {
  id: string;
  type: string;
  title: string;
  description: string | null;
  fileUrl: string;
  fileName: string;
  fileSize: number | null;
  order: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  ppidCategory: PpidCategory | null;
  year: number | null;
}

export default function PpidAdminPage() {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [year, setYear] = useState("");
  const permissions = usePpidPermissions();
  const canCreate = permissions.includes("ppid.create");
  const canUpdate = permissions.includes("ppid.update");
  const canDelete = permissions.includes("ppid.delete");
  const years = Array.from(
    new Set(documents.flatMap((doc) => (doc.year ? [doc.year] : []))),
  ).sort((a, b) => b - a);
  const filteredDocuments = documents.filter(
    (doc) =>
      (!category ||
        (category === "uncategorized"
          ? !doc.ppidCategory
          : doc.ppidCategory === category)) &&
      (!year || String(doc.year) === year) &&
      `${doc.title} ${doc.description ?? ""}`
        .toLocaleLowerCase("id")
        .includes(search.toLocaleLowerCase("id")),
  );

  const { isOpen, onOpen, onClose } = useDisclosure();
  const [formData, setFormData] = useState({
    id: "",
    type: "PPID",
    title: "",
    description: "",
    fileUrl: "",
    fileName: "",
    fileSize: 0,
    order: 0,
    ppidCategory: "",
    year: "",
    isActive: true,
  });

  const {
    isOpen: isDeleteOpen,
    onOpen: onDeleteOpen,
    onClose: onDeleteClose,
  } = useDisclosure();
  const [documentToDelete, setDocumentToDelete] = useState<Document | null>(
    null,
  );

  useEffect(() => {
    fetchDocuments();
  }, []);

  const fetchDocuments = async () => {
    setError("");
    try {
      const response = await fetch(
        "/api/documents?type=PPID&includeInactive=true",
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Dokumen gagal dimuat.");
      setDocuments(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Dokumen gagal dimuat.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setFormData({
      id: "",
      type: "PPID",
      title: "",
      description: "",
      fileUrl: "",
      fileName: "",
      fileSize: 0,
      order: documents.length + 1,
      ppidCategory: "",
      year: "",
      isActive: true,
    });
    setError("");
    onOpen();
  };

  const handleEdit = (document: Document) => {
    setFormData({
      id: document.id,
      type: "PPID",
      title: document.title,
      description: document.description || "",
      fileUrl: document.fileUrl,
      fileName: document.fileName,
      fileSize: document.fileSize || 0,
      order: document.order,
      ppidCategory: document.ppidCategory ?? "",
      year: document.year?.toString() ?? "",
      isActive: document.isActive,
    });
    setError("");
    onOpen();
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    try {
      const method = formData.id ? "PUT" : "POST";
      const response = await fetch("/api/documents", {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          ppidCategory: formData.ppidCategory || null,
          year: formData.year ? Number(formData.year) : null,
        }),
      });

      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Operasi dokumen gagal.",
        );
      if (response.ok) {
        await fetchDocuments();
        onClose();
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Dokumen gagal disimpan.",
      );
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = (document: Document) => {
    setDocumentToDelete(document);
    onDeleteOpen();
  };

  const handleDelete = async () => {
    if (!documentToDelete) return;
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/documents?id=${documentToDelete.id}`, {
        method: "DELETE",
      });

      if (!response.ok)
        throw new Error(
          (await response.json()).error || "Operasi dokumen gagal.",
        );
      if (response.ok) {
        await fetchDocuments();
        onDeleteClose();
      }
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Dokumen gagal dihapus.",
      );
    } finally {
      setSaving(false);
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return "-";
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(2)} KB`;
    return `${(kb / 1024).toFixed(2)} MB`;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  return (
    <AdminPageLayout
      title="Manajemen Dokumen PPID"
      description="Kelola dokumen PPID (Pejabat Pengelola Informasi dan Dokumentasi)"
      icon={<DocumentIcon className="w-8 h-8" />}
    >
      {error && !isOpen && !isDeleteOpen && (
        <div role="alert" className="space-y-2 text-danger">
          <p>{error}</p>
          <Button onPress={fetchDocuments}>Coba lagi</Button>
        </div>
      )}
      <Card>
        <CardBody>
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Input
              aria-label="Cari dokumen"
              placeholder="Cari dokumen…"
              value={search}
              onValueChange={setSearch}
              className="max-w-sm"
            />
            <label className="text-sm">
              Kategori{" "}
              <select
                aria-label="Filter kategori"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                className="rounded-lg border bg-content1 p-2"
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
            <label className="text-sm">
              Tahun{" "}
              <select
                aria-label="Filter tahun"
                value={year}
                onChange={(event) => setYear(event.target.value)}
                className="rounded-lg border bg-content1 p-2"
              >
                <option value="">Semua tahun</option>
                {years.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex justify-end mb-4">
            <Button
              color="primary"
              startContent={<PlusIcon className="w-4 h-4" />}
              isDisabled={!canCreate}
              onPress={handleAdd}
            >
              Tambah Dokumen PPID
            </Button>
          </div>

          <Table aria-label="Dokumen PPID table">
            <TableHeader>
              <TableColumn>NO</TableColumn>
              <TableColumn>JUDUL</TableColumn>
              <TableColumn>DESKRIPSI</TableColumn>
              <TableColumn>FILE</TableColumn>
              <TableColumn>UKURAN</TableColumn>
              <TableColumn>URUTAN</TableColumn>
              <TableColumn>AKSI</TableColumn>
            </TableHeader>
            <TableBody emptyContent="Belum ada dokumen PPID">
              {filteredDocuments.map((doc, index) => (
                <TableRow key={doc.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>
                    <p className="font-semibold">{doc.title}</p>
                    <p className="text-xs text-default-500">
                      {doc.ppidCategory
                        ? PPID_CATEGORIES[doc.ppidCategory]
                        : "Belum dikategorikan"}{" "}
                      · {doc.year ?? "Tanpa tahun"} ·{" "}
                      {doc.isActive ? "Aktif" : "Nonaktif"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <p className="text-sm text-default-500 line-clamp-2">
                      {doc.description || "-"}
                    </p>
                  </TableCell>
                  <TableCell>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-primary hover:underline"
                    >
                      <DocumentIcon className="w-4 h-4" />
                      <span className="text-sm">{doc.fileName}</span>
                    </a>
                  </TableCell>
                  <TableCell>{formatFileSize(doc.fileSize)}</TableCell>
                  <TableCell>{doc.order}</TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        isIconOnly
                        variant="light"
                        aria-label={`Edit ${doc.title}`}
                        isDisabled={!canUpdate}
                        onPress={() => handleEdit(doc)}
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        isIconOnly
                        variant="light"
                        color="danger"
                        aria-label={`Hapus ${doc.title}`}
                        isDisabled={!canDelete}
                        onPress={() => confirmDelete(doc)}
                      >
                        <TrashIcon className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardBody>
      </Card>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        isDismissable={!saving}
        hideCloseButton={saving}
        isKeyboardDismissDisabled={saving}
        size="2xl"
        scrollBehavior="inside"
      >
        <ModalContent>
          <ModalHeader>
            {formData.id ? "Edit Dokumen PPID" : "Tambah Dokumen PPID Baru"}
          </ModalHeader>
          <ModalBody>
            {error && (
              <p role="alert" className="text-danger">
                {error}
              </p>
            )}
            <label className="space-y-2 text-sm">
              <span>Kategori dokumen</span>
              <select
                value={formData.ppidCategory}
                onChange={(event) =>
                  setFormData({ ...formData, ppidCategory: event.target.value })
                }
                className="block w-full rounded-lg border bg-content1 p-3"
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
              label="Tahun dokumen (opsional)"
              type="number"
              min={1900}
              max={9999}
              value={formData.year}
              onValueChange={(year) => setFormData({ ...formData, year })}
            />
            <Switch
              isSelected={formData.isActive}
              onValueChange={(isActive) =>
                setFormData({ ...formData, isActive })
              }
            >
              Tampilkan di situs publik
            </Switch>
            <Input
              label="Judul Dokumen"
              value={formData.title}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, title: e.target.value })
              }
              isRequired
            />
            <Textarea
              label="Deskripsi"
              value={formData.description}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({ ...formData, description: e.target.value })
              }
              minRows={3}
            />
            <DocumentUpload
              label="File Dokumen"
              value={formData.fileUrl}
              onChange={(url, fileName, fileSize) =>
                setFormData({ ...formData, fileUrl: url, fileName, fileSize })
              }
            />
            <Input
              label="Urutan"
              type="number"
              value={formData.order.toString()}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setFormData({
                  ...formData,
                  order: parseInt(e.target.value) || 0,
                })
              }
            />
          </ModalBody>
          <ModalFooter>
            <Button variant="light" isDisabled={saving} onPress={onClose}>
              Batal
            </Button>
            <Button
              color="primary"
              onPress={handleSave}
              isLoading={saving}
              isDisabled={saving || !formData.title.trim() || !formData.fileUrl}
            >
              Simpan
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>

      {/* Delete Modal */}
      <Modal
        isOpen={isDeleteOpen}
        onClose={onDeleteClose}
        isDismissable={!saving}
        hideCloseButton={saving}
        isKeyboardDismissDisabled={saving}
      >
        <ModalContent>
          <ModalHeader>Konfirmasi Hapus</ModalHeader>
          <ModalBody>
            {error && (
              <p role="alert" className="text-danger">
                {error}
              </p>
            )}
            <p>
              Apakah Anda yakin ingin menghapus dokumen{" "}
              <strong>{documentToDelete?.title}</strong>?
            </p>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" isDisabled={saving} onPress={onDeleteClose}>
              Batal
            </Button>
            <Button color="danger" isLoading={saving} onPress={handleDelete}>
              Hapus
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </AdminPageLayout>
  );
}
