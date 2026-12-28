import Image from "next/image";
import Link from "next/link";
import CalledOff from "@/components/CalledOff";
import CourseList from "@/components/CourseList";
import Icon from "@/components/Icon";
import PracticeList from "@/components/PracticeList";
import Speak from "@/components/Speak";
import Week, { type WeekDay } from "@/components/Week";
import { dateText, nextSevenDays, timeText, todayKey } from "@/lib/date";
import { getBoard } from "@/lib/enroll";
import { guideOfDay } from "@/lib/guides";
import { listNotices } from "@/lib/off";
import { currentUser } from "@/lib/session";
import face from "@/public/images/home-hello.jpg";

export const dynamic = "force-dynamic"; // 날짜가 매일 바뀐다

export default async function Home() {
  const { items } = await getBoard(), u = await currentUser().catch(() => null), off = u ? await listNotices(u.id).catch(() => []) : [];
  const days: WeekDay[] = nextSevenDays().map((x) => ({
    key: x.key, d: x.d, day: x.day, label: `${dateText(x)} ${x.day}요일`,
    items: items.filter((i) => i.x.key === x.key).map(({ c }) => ({ id: c.id, title: c.title, time: timeText(c.time), icon: c.icon })),
  }));
  const g = guideOfDay(todayKey());
  return (
    <>
      <CalledOff list={off} back="/" />
      <div className="hiw"><section className="hi">
        <div>
          <h1 data-read>안녕하세요!<br />오늘은 <br className="m" /><em>무엇을 배워</em><br />볼까요?</h1>
          <p className="s" data-read>천천히 배워도 괜찮아요.</p>
          <Speak />
        </div>
        <div className="orb"><Image src={face} alt="휴대폰을 함께 들고 환하게 웃는 어르신 부부" sizes="(min-width:1100px) 21rem, (min-width:700px) 17rem, 8rem" preload /></div>
        <Link href="/classes" className="btn y">내게 맞는 수업 찾기</Link>
      </section></div>
      <section className="sec"><div className="row b"><h2 data-read>오늘의 할 일</h2><Link href="/practice" className="btn sm">연습 더 보기</Link></div>
        <div className="todo"><Link href={`/learn/${g.id}`} className="today"><span className="art"><Icon name={g.icon} size={34} /></span><span className="grow" data-read><span className="s">오늘의 배움 · 약 {g.min}분</span><b>{g.title}</b><span className="s">{g.why}</span></span><Icon name="next" size={26} /></Link></div>
        <PracticeList limit={2} /></section>
      <section className="sec"><div className="row b"><h2 data-read>무엇을 배워 볼까요?</h2><Link href="/learn" className="btn sm">전체 보기</Link></div><CourseList /></section>
      <section className="sec">
        <div className="row b"><h2 data-read>다가오는 수업</h2><Link href="/classes" className="btn sm">전체 보기</Link></div>
        <Week days={days} />
        {items.some((i) => i.c.sample) && <p className="s">‘예시’ 수업은 연습용이라 실제로 열리지 않아요.</p>}
      </section>
      <section className="sec">
        <h2 data-read>처음 오셨다면</h2>
        <div className="todo">
          <Link href="/my"><span className="art"><Icon name="text" size={34} /></span><span className="grow"><span className="s">글자가 작다면</span><b data-read>글자 크기 맞추기</b></span><Icon name="next" size={26} /></Link>
          <Link href="/community"><span className="art"><Icon name="talk" size={34} /></span><span className="grow"><span className="s">궁금한 것이 있다면</span><b data-read>자주 묻는 질문 보기</b></span><Icon name="next" size={26} /></Link>
          <Link href="/safety"><span className="art"><Icon name="shield" size={34} /></span><span className="grow"><span className="s">수상한 문자가 걱정된다면</span><b data-read>사기 문자 구별 연습</b></span><Icon name="next" size={26} /></Link>
          <Link href="/words"><span className="art"><Icon name="book" size={34} /></span><span className="grow"><span className="s">어려운 말이 나왔다면</span><b data-read>쉬운 용어 풀이</b></span><Icon name="next" size={26} /></Link>
        </div>
      </section>
      <Link href="/community" className="help"><b aria-hidden="true">?</b>도움말</Link>
    </>
  );
}
