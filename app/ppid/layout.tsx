import { PpidNavigation } from "@/components/ppid/navigation";

export default function PpidLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8">
      <PpidNavigation />
      {children}
    </div>
  );
}
