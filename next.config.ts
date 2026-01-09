import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async rewrites() {
    const backendUrl =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
    const backendBase = backendUrl.replace(/\/api$/, "");

    return [
      {
        source: "/api/audio/:path*",
        destination: `${backendBase}/audio/:path*`,
      },
      {
        source: "/api/images/:path*",
        destination: `${backendBase}/images/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
