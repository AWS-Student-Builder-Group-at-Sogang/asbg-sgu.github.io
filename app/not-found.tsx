import Link from "next/link";
export default function NotFound() {
  return (
    <section>
      <p className="eyebrow">404</p>
      <h1>페이지를 찾을 수 없습니다</h1>
      <p className="lead">주소를 확인하거나 홈으로 이동해 주세요.</p>
      <Link href="/" className="button secondary">
        홈으로 이동
      </Link>
    </section>
  );
}
