"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navigation() {
  const path = usePathname();
  const links = [
    { href: "/", label: "홈" },
    { href: "/about", label: "학회 소개" },
    { href: "/sessions", label: "세션 및 행사" },
    { href: "/core-team", label: "Core Team" },
  ];
  return (
    <nav aria-label="주 메뉴">
      {links.map(({ href, label }) => {
        const active = href === "/" ? path === "/" : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
