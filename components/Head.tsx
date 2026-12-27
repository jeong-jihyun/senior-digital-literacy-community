import type { ReactNode } from "react";
import Speak from "./Speak";

export default function Head({ title, sub }: { title: ReactNode; sub?: string }) {
  return (
    <div className="row b wrap">
      <div><h1 data-read>{title}</h1>{sub && <p className="s" data-read>{sub}</p>}</div>
      <Speak />
    </div>
  );
}
