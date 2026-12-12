import { site } from "@/lib/content";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "학회 소개" };

export default function AboutPage() {
  const links = site.socialLinks;
  return (
    <>
      <header className="intro page-intro">
        <p className="eyebrow">AWS Student Builder Group at Sogang Univ</p>
        <h1>함께 배우고, 만들고, 나누는 ASBG</h1>
        <p className="intro-description reading-width">
          서강대학교 AWS Student Builder Group은 클라우드 기술을 함께 배우고
          직접 활용하며 경험을 나누는 학생 커뮤니티입니다. 정규 세션과 소규모
          스터디에서 얻은 지식을 기록하고, 서로의 배움을 이어갑니다.
        </p>
      </header>
      <section aria-labelledby="activities-title">
        <div className="section-heading">
          <h2 id="activities-title">주요 활동</h2>
        </div>
        <div className="about-activities">
          <section className="management-section">
            <h3>테크토크와 핸즈온</h3>
            <p>
              클라우드와 개발 기술을 주제로 생각과 경험을 공유합니다.
              핸즈온에서는 배운 내용을 직접 구현하며 이해를 넓힙니다.
            </p>
          </section>
          <section className="management-section">
            <h3>소규모 스터디</h3>
            <p>
              관심 있는 기술을 함께 깊이 탐구합니다. 활동 기록과 회고를 남기며
              학습 과정에서 발견한 질문과 해결 방법을 나눕니다.
            </p>
          </section>
          <section className="management-section">
            <h3>커뮤니티 활동</h3>
            <p>
              외부 행사와 커뮤니티를 통해 다양한 개발자의 경험을 접하고,
              학회에서 쌓은 배움을 더 넓은 커뮤니티와 공유합니다.
            </p>
          </section>
        </div>
      </section>
      {links.length > 0 && (
        <section className="separated">
          <h2>공식 커뮤니티</h2>
          <div className="button-row">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.url}
                className="button secondary"
                rel="noopener noreferrer"
              >
                {link.label}
              </a>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
