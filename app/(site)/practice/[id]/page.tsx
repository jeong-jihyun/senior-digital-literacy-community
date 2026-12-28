import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Icon from "@/components/Icon";
import PracticeRun from "@/components/PracticeRun";
import { findPractice, PRACTICES } from "@/lib/practice";
type P = { params: Promise<{ id: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PRACTICES.map((p) => ({ id: p.id }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: findPractice((await params).id)?.title ?? "연습" }; }
export default async function PracticePage({ params }: P) {
  const p = findPractice((await params).id);
  if (!p) notFound();
  return <><Link href="/learning" className="back"><Icon name="back" size={24} />내 배움</Link><PracticeRun p={p} /></>;
}
