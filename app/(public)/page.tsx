import Link from "next/link";
import { archive, entryHref, typeLabels } from "@/lib/content";
export default function HomePage() {
  return (
    <>
      <section className="intro">
        <p className="eyebrow">서강대학교 AWS Student Builder Group</p>
        <h1>
          함께 배우고 만드는
          <br />
          클라우드의 경험
        </h1>
        <p className="intro-description">
          테크토크에서 나눈 생각을 핸즈온으로 직접 만들고,
          <br className="desktop-break" />
          세션과 행사에서 쌓은 경험을 함께 기록합니다.
        </p>
        <div className="button-row">
          <Link className="button" href="/sessions">
            활동 기록 보기
          </Link>
          <Link className="button secondary" href="/about">
            학회 소개
          </Link>
        </div>
      </section>
      <div className="home-columns">
        <section>
          <div className="section-heading">
            <h2>최근 세션 및 행사</h2>
            <Link href="/sessions">전체 기록</Link>
          </div>
          {archive.slice(0, 5).map((entry) => (
            <article className="archive-row" key={entry.id}>
              <span className="badge">{typeLabels[entry.type]}</span>
              <h3>
                <Link href={entryHref(entry.id)}>{entry.title}</Link>
              </h3>
              <time dateTime={entry.date}>{entry.date}</time>
            </article>
          ))}
          {!archive.length && (
            <p className="empty-state">새로운 활동 기록을 준비하고 있습니다.</p>
          )}
        </section>
        <section>
          <div className="section-heading">
            <h2>Core Team</h2>
          </div>
          <p className="lead">
            함께 배울 주제를 찾고, 만남을 준비하고, 학회의 경험을 이어가는
            사람들입니다.
          </p>
          <Link className="button secondary" href="/core-team">
            운영진 소개
          </Link>
        </section>
      </div>
    </>
  );
}
