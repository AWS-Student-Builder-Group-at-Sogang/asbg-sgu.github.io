"use client";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
export function BackButton() {
  const pathname = usePathname();
  const router = useRouter();
  const firstPath = useRef(pathname);
  const navigated = useRef(false);
  useEffect(() => {
    if (pathname !== firstPath.current) navigated.current = true;
  }, [pathname]);
  if (!/^\/sessions\/(detail|manage)\/?$/.test(pathname)) return null;
  return (
    <button
      type="button"
      className="back-button"
      onClick={() => {
        if (
          navigated.current ||
          (document.referrer &&
            new URL(document.referrer).origin === location.origin)
        )
          router.back();
        else router.push(pathname.startsWith("/sessions/") ? "/sessions" : "/");
      }}
    >
      ← 뒤로가기
    </button>
  );
}
