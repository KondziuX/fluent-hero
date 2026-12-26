import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Przenosimy wskaźniki deweloperskie (w tym ikonę N) na prawy dolny róg
  devIndicators: {
    position: "bottom-right",
  },
  // Stare adresy (sklep, ranking, misje, profil) prowadzą do nowych ekranów.
  async redirects() {
    return [
      { source: "/shop", destination: "/learn", permanent: false },
      { source: "/leaderboard", destination: "/learn", permanent: false },
      { source: "/quests", destination: "/learn", permanent: false },
      { source: "/profile", destination: "/ustawienia", permanent: false },
    ];
  },
  // Service worker musi być zawsze pobierany świeży.
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [{ key: "Cache-Control", value: "no-cache, no-store, must-revalidate" }],
      },
    ];
  },
};

export default nextConfig;
