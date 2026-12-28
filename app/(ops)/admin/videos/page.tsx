import type { Metadata } from "next";
import Link from "next/link";
import Refresh from "@/components/Refresh";
import Submit from "@/components/Submit";
import VideoUpload from "@/components/VideoUpload";
import { requireStaff } from "@/lib/session";
import { lengthText } from "@/lib/videos";
import { PART, readStore, SIZE_MAX, storeMessage, storeReady, TITLE_LEN } from "@/lib/vstore";
import { videoAction } from "../actions";
export const metadata: Metadata = { title: "동영상" };
const MSG: Record<string, string> = { renamed: "제목을 고쳤어요. 학습자 화면에는 몇 분 뒤에 바뀌어요.", removed: "지웠어요. 학습자 화면에서는 몇 분 뒤에 사라져요.", retry: "다시 바꾸는 중이에요.", dropped: "실패한 파일을 지웠어요.", title: "제목을 40자 안으로 적어 주세요. 전화번호 같은 번호는 넣을 수 없어요.", fail: "처리하지 못했어요. 잠시 뒤에 다시 해 주세요." };

export default async function Videos({ searchParams }: { searchParams: Promise<{ m?: string; edit?: string; del?: string }> }) {
  await requireStaff(true);
  const q = await searchParams, ready = storeReady();
  let error = "", s: Awaited<ReturnType<typeof readStore>> = { list: [], waiting: [] };
  if (ready) try { s = await readStore(); } catch (e) { console.error("동영상 목록", e instanceof Error ? e.message : e); error = storeMessage(e); }
  const act = (id: string, what: string, t: string, cls = "btn sm") => <form action={videoAction}><input type="hidden" name="id" value={id} /><input type="hidden" name="do" value={what} /><Submit className={cls}>{t}</Submit></form>;
  return (
    <>
      <div className="row b wrap"><div><h1>동영상</h1><p className="s">등록하면 학습자의 ‘동영상으로 배우기’에 나와요.</p></div><Link href="/videos" className="btn sm">학습자 화면 보기</Link></div>
      {q.m && MSG[q.m] && <p className="note" role="status"><b>{MSG[q.m]}</b></p>}
      {!ready ? <section className="card narrow"><h2>아직 연결하지 않았어요</h2><p>동영상을 보관할 깃허브 열쇠를 넣으면 여기서 등록할 수 있어요.</p></section>
        : error ? <p className="card narrow err" role="alert">{error}</p>
        : <div className="g2">
          <VideoUpload part={PART} max={SIZE_MAX} titleMax={TITLE_LEN} />
          <div className="sec">
            {s.waiting.length > 0 && <section className="card"><h2>처리하는 중</h2>{s.waiting.some((w) => !w.failed) && <Refresh every={20000} />}<div className="li">{s.waiting.map((w) => <div key={w.id} className="row b wrap"><div className="grow"><b>{w.title}</b><p className="s">{w.failed ? "바꾸지 못했어요. 파일이 깨졌거나 동영상이 아닐 수 있어요." : "휴대폰에 맞는 크기로 바꾸고 있어요. 몇 분 걸려요."}</p></div>{w.failed && <div className="row">{act(w.id, "retry", "다시 하기")}{act(w.id, "drop", "지우기")}</div>}</div>)}</div></section>}
            <section className="card"><h2>등록한 동영상 {s.list.length}개</h2>
              {s.list.length ? <div className="li">{s.list.map((v) => q.edit === v.id ? <form key={v.id} action={videoAction} className="sec"><input type="hidden" name="id" value={v.id} /><input type="hidden" name="do" value="rename" /><label className="field">제목<input name="title" defaultValue={v.title} maxLength={TITLE_LEN} required autoComplete="off" /></label><div className="g2"><Submit>저장하기</Submit><Link href="/admin/videos" className="btn">취소</Link></div></form>
                : q.del === v.id ? <div key={v.id} className="sec" role="alert"><p><b>‘{v.title}’을(를) 지울까요?</b><br />앱에서 다시 되돌릴 수 없어요. 깃허브의 예전 기록에는 남아요.</p><div className="g2"><Link href="/admin/videos" className="btn y">아니요</Link>{act(v.id, "remove", "네, 지울게요", "btn d")}</div></div>
                : <div key={v.id} className="row b wrap"><div className="grow"><b>{v.title}</b><p className="s">{lengthText(v.seconds)}</p></div><div className="row"><Link href={`/admin/videos?edit=${v.id}`} scroll={false} className="btn sm" aria-label={`${v.title} 제목 고치기`}>제목 고치기</Link><Link href={`/admin/videos?del=${v.id}`} scroll={false} className="btn sm" aria-label={`${v.title} 지우기`}>지우기</Link></div></div>)}</div> : <p>아직 등록한 동영상이 없어요.</p>}
            </section>
          </div>
        </div>}
    </>
  );
}
