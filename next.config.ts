import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ["uki.local", "192.168.8.165"],

  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
};

export default nextConfig;
