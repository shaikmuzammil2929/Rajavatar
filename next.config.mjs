/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  outputFileTracingIncludes: {
    "/**": ["./prisma/dev.db"],
    "/api/**": ["./prisma/dev.db"],
  },
};

export default nextConfig;
