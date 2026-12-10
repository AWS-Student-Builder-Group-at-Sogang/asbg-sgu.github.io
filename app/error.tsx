"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="reading-width">
      <h1>화면을 불러오지 못했습니다</h1>
      <p role="alert" className="lead">
        잠시 후 다시 시도해 주세요. 문제가 계속되면 운영자에게 문의해 주세요.
      </p>
      <button type="button" className="button" onClick={reset}>
        다시 시도
      </button>
    </section>
  );
}
