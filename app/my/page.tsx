import type { Metadata } from "next";
import Head from "@/components/Head";
import SettingsForm from "@/components/SettingsForm";
export const metadata: Metadata = { title: "마이" };
export default function My() {
  return (<><Head title="마이" sub="보기 편하게 바꿔 보세요." /><SettingsForm /></>);
}
