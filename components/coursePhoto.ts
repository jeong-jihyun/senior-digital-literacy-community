import type { CourseId } from "@/lib/guides";
import ai from "@/public/images/course-ai.jpg";
import first from "@/public/images/course-first.jpg";
import life from "@/public/images/course-life.jpg";
import safe from "@/public/images/course-safe.jpg";
/** 사용자가 배움 자료에 맞춰 만들어 준 사진. pos는 넓게 잘릴 때 얼굴이 보이는 자리 */
export const PHOTO: Record<CourseId, { src: typeof ai; pos: string }> = { first: { src: first, pos: "50% 19%" }, life: { src: life, pos: "50% 12%" }, safe: { src: safe, pos: "50% 3%" }, ai: { src: ai, pos: "50% 19%" } };
