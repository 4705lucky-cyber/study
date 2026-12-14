import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "STUDY ACHIEVE — 나의 공부 성장 대시보드",
  description: "공부 계획, 달성률, 집중 시간과 성적을 관리하는 학습 플래너",
  applicationName: "STUDY ACHIEVE",
  manifest: "/study/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "STUDY ACHIEVE" },
};

export default function AchieveLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return children;
}
