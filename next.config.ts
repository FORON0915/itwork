import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 로그인 정보(쿠키)를 읽는 화면이 대부분이라 cacheComponents는 켜지 않습니다.
  turbopack: {
    rules: {
      "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" },
    },
  },
};

export default nextConfig;
