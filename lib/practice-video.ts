import { createHash } from "node:crypto";
/** 연습마다 만들어 둔 '따라 보기' 동영상의 번호. 동영상 저장소에 이 번호로 올린다. */
export const practiceVideo = (id: string) => createHash("sha256").update(`practice:${id}`).digest("hex").slice(0, 16);
