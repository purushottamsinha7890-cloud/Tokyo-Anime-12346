/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  allowedDevOrigins: [
    "**.run.app",
    "**.aistudio.google.com",
    "localhost",
    "127.0.0.1",
  ],
  serverExternalPackages: ["wreq-js"],
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
