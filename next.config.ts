import type { NextConfig } from "next";

const pagesBasePath = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = {
  devIndicators: false,
  trailingSlash: true,
  basePath: pagesBasePath ?? "",
  output: pagesBasePath === undefined ? undefined : "export",
  env: { NEXT_PUBLIC_BASE_PATH: pagesBasePath ?? "" },
};

export default nextConfig;
