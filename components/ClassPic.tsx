import Image from "next/image";
import type { Class } from "@/lib/classes";
import { classPhoto } from "./classPhoto";
/** 운영자가 넣은 사진이 있으면 그것을, 없으면 주제에 맞는 기본 사진을 보여 준다. */
export default function ClassPic({ c, sizes, className, alt = false, preload }: { c: Pick<Class, "id" | "cat" | "title" | "photo">; sizes: string; className?: string; alt?: boolean; preload?: boolean }) {
  if (c.photo) return <Image src={`/api/class-photo/${c.id}?v=${c.photo}`} unoptimized width={1200} height={800} className={className} alt={alt ? `${c.title} 수업 사진` : ""} style={{ objectPosition: "50% 30%" }} preload={preload} />;
  const p = classPhoto(c);
  return <Image src={p.src} className={className} alt={alt ? p.alt : ""} style={{ objectPosition: p.pos }} sizes={sizes} preload={preload} />;
}
