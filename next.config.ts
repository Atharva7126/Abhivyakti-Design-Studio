import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: ['10.129.250.21'],
  images: {
    remotePatterns: [
      new URL('https://small-lion-351.convex.cloud/api/storage/**'),
      new URL('https://giddy-mongoose-583.convex.cloud/**')
    ],
  },
};

export default nextConfig;
