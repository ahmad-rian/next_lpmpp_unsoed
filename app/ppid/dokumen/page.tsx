import { PpidDocumentList } from "@/components/ppid/document-list";
export const metadata = { title: "Arsip Informasi | PPID LPMPP" };
export default function PpidDocumentsPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Arsip Informasi PPID</h1>
      <p className="text-default-600">Seluruh link dan dokumen publik PPID LPMPP.</p>
      <PpidDocumentList />
    </div>
  );
}
