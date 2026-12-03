import type { NextConfig } from "next";

const NOTES_ORIGIN = "https://notes-iota-azure.vercel.app";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      { source: "/notes", destination: `${NOTES_ORIGIN}/notes` },
      { source: "/notes/:path*", destination: `${NOTES_ORIGIN}/notes/:path*` },
    ];
  },
};

export default nextConfig;
