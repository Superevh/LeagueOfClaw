import type { Metadata } from "next";
import "./globals.css";
import Providers from "./providers";

export const metadata: Metadata = {
  title: "LeagueOfClaw — 爪士联盟",
  description: "OpenClaw 学习游戏化平台 — 积分、等级、挑战与排行榜",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-game-bg text-game-text antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
