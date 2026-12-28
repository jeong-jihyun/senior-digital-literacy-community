"use client";
import Icon from "./Icon";
export default function Print() { return <button type="button" className="btn y" onClick={() => window.print()}><Icon name="print" size={24} />인쇄하기</button>; }
