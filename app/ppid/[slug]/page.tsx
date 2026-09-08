import { notFound } from "next/navigation";
import { PpidPublicPage } from "@/components/ppid/page-content";
import { getPpidSection, PPID_SECTIONS } from "@/lib/ppid";

export function generateStaticParams() {
  return PPID_SECTIONS.slice(1).map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const section = getPpidSection((await params).slug);
  return { title: section ? `${section.title} | PPID LPMPP` : "PPID LPMPP" };
}
export default async function PpidSectionPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "beranda" || !getPpidSection(slug)) notFound();
  return <PpidPublicPage key={slug} slug={slug} />;
}
