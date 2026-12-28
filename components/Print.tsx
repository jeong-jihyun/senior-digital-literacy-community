"use client";
import Icon from "./Icon";
export default function Print({ label = "인쇄하기", plain }: { label?: string; plain?: boolean }) { return <button type="button" className={plain ? "btn" : "btn y"} onClick={() => window.print()}><Icon name="print" size={24} />{label}</button>; }
