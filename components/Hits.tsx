import { dateText, fromKey } from "@/lib/date";
import type { Hit } from "@/lib/off";
export default function Hits({ list, tell }: { list: Hit[]; tell?: boolean }) {
  return <div className="li">{list.map((h, i) => { const x = fromKey(h.date); return <div key={i}><b>{h.title}</b><p className="s">{dateText(x)}({x.day}){!tell && ` · 신청·대기 ${h.users + h.guests.length}명`}</p>{h.guests.length > 0 && <p>{!tell && "직접 알려 드릴 분: "}{h.guests.join(", ")}</p>}</div>; })}</div>;
}
