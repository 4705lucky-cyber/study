import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "STUDY ACHIEVE",
    short_name: "ACHIEVE",
    description: "나의 공부 계획과 성취를 관리하는 학습 플래너",
    start_url: "/achieve",
    display: "standalone",
    background_color: "#f5f7fb",
    theme_color: "#263b70",
    lang: "ko-KR",
  };
}
