import Link from "next/link";
import { archive } from "@/lib/content";
import { ArchiveCard } from "@/components/archive-card";
import { CloudGraphic } from "@/components/cloud-graphic";
export default function HomePage() {
  return (
    <>
      <section className="home-hero">
        <div>
          <p className="eyebrow">서강대학교 AWS Student Builder Group</p>
          <h1>
            함께 배우고 만드는
            <br />
            <span>클라우드의 경험</span>
          </h1>
          <p className="intro-description">
            테크토크에서 나눈 생각을 핸즈온으로 직접 만들고,
            <br className="desktop-break" />
            세션과 행사에서 쌓은 경험을 함께 기록합니다.
          </p>
          <div className="button-row">
            <Link className="button" href="/sessions">
              활동 기록 보기 <span aria-hidden="true">↗</span>
            </Link>
            <Link className="button secondary" href="/about">
              학회 소개
            </Link>
          </div>
        </div>
        <CloudGraphic />
      </section>
      <section className="home-archive">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ARCHIVE</p>
            <h2>최근 세션 및 행사</h2>
          </div>
          <Link href="/sessions">
            전체 기록 <span aria-hidden="true">↗</span>
          </Link>
        </div>
        <div className="session-grid" data-count={Math.min(archive.length, 3)}>
          {archive.slice(0, 3).map((entry) => (
            <ArchiveCard key={entry.id} entry={entry} />
          ))}
        </div>
        {!archive.length && (
          <p className="empty-state">새로운 활동 기록을 준비하고 있습니다.</p>
        )}
      </section>
      <section className="home-activities">
        <div className="section-heading">
          <div>
            <p className="eyebrow">HOW WE LEARN</p>
            <h2>배움이 경험으로 이어지는 곳</h2>
          </div>
        </div>
        <div className="about-activities">
          <section className="management-section">
            <span className="activity-index">01 / TALK</span>
            <h3>테크토크</h3>
            <p>클라우드와 개발 기술을 주제로 서로의 지식과 경험을 나눕니다.</p>
          </section>
          <section className="management-section">
            <span className="activity-index">02 / BUILD</span>
            <h3>핸즈온</h3>
            <p>
              함께 배운 기술을 직접 구현하며 아이디어를 실제 경험으로 만듭니다.
            </p>
          </section>
          <section className="management-section">
            <span className="activity-index">03 / GROW</span>
            <h3>스터디</h3>
            <p>관심 있는 주제를 함께 탐구하고 학습 과정과 발견을 기록합니다.</p>
          </section>
        </div>
      </section>
    </>
  );
}
