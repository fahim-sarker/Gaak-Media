import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Redux initializes internal action types with Math.random(), which the
  // Cache Components prerender check rejects. This page is static, so keep
  // standard rendering instead.
  cacheComponents: false,
};

export default nextConfig;
