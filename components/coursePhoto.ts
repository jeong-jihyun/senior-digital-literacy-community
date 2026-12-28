import type { Course } from "@/lib/guides";
import cheer from "@/public/images/cheer.jpg";
import group from "@/public/images/group.jpg";
import tablet from "@/public/images/tablet.jpg";
import teacher from "@/public/images/teacher.jpg";
export const PHOTO: Record<Course["photo"], typeof cheer> = { cheer, group, tablet, teacher };
