import type { NextConfig } from "next";

const isGitHubPages = process.env.GITHUB_PAGES === "true";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  ...(isGitHubPages
    ? {
        output: "export",
        basePath: "/study",
        trailingSlash: true,
        assetPrefix: "/study/",
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
