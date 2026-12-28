import Link from "next/link";
export default function NotFound() {
  return <section className="card narrow"><h1>찾는 화면이 없어요</h1><p>주소가 바뀌었거나 없어진 화면이에요.</p><Link href="/" className="btn y">홈으로 가기</Link></section>;
}
