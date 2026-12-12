import type { Metadata } from "next";
import { team } from "@/lib/content";
export const metadata: Metadata = { title: "Core Team" };
export default function CoreTeamPage() {
  return (
    <>
      <header className="intro page-intro">
        <p className="eyebrow">함께 만드는 ASBG</p>
        <h1>Core Team</h1>
        <p className="intro-description reading-width">
          세션과 행사를 기획하고, 서로의 배움이 이어질 수 있도록 학회를
          운영합니다.
        </p>
      </header>
      <div className="about-activities">
        {team.map((member, index) => (
          <article
            className="management-section"
            key={`${member.name}-${index}`}
          >
            <p className="eyebrow">{member.role}</p>
            <h2>{member.name}</h2>
            <p>{member.introduction}</p>
            {member.link && (
              <a href={member.link} rel="noopener noreferrer">
                프로필 보기
              </a>
            )}
          </article>
        ))}
      </div>
      {!team.length && (
        <p className="empty-state">Core Team 소개를 준비하고 있습니다.</p>
      )}
    </>
  );
}
