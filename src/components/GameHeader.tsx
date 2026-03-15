"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { usePathname } from "next/navigation";
import { getLevelInfo } from "@/lib/gameLogic";

interface GameHeaderProps {
  userXP?: number;
}

export default function GameHeader({ userXP = 0 }: GameHeaderProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const levelInfo = getLevelInfo(userXP);

  const navItems = [
    { href: "/dashboard", label: "主页", icon: "🏠" },
    { href: "/challenges", label: "挑战", icon: "⚔️" },
    { href: "/leaderboard", label: "排行榜", icon: "🏆" },
    { href: "/profile", label: "档案", icon: "👤" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-game-border bg-game-surface/95 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-2 group">
          <span className="text-2xl">🐾</span>
          <span className="font-bold text-lg text-game-gold group-hover:text-game-gold-light transition-colors">
            LeagueOfClaw
          </span>
        </Link>

        {/* Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1.5 ${
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "bg-game-purple/20 text-game-purple-light border border-game-purple/40"
                  : "text-game-muted hover:text-game-text hover:bg-game-card"
              }`}
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        {/* User info */}
        {session?.user && (
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col items-end">
              <span className="text-xs font-semibold text-game-text">
                {session.user.name}
              </span>
              <span className="text-xs" style={{ color: levelInfo.color }}>
                {levelInfo.icon} {levelInfo.name}
              </span>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-xs text-game-muted hover:text-game-red transition-colors px-3 py-1.5 rounded-lg hover:bg-red-900/20 border border-transparent hover:border-red-900/40"
            >
              退出
            </button>
          </div>
        )}
      </div>

      {/* Mobile nav */}
      <div className="md:hidden border-t border-game-border flex">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 py-2 flex flex-col items-center gap-0.5 text-xs transition-colors ${
              pathname === item.href
                ? "text-game-purple-light"
                : "text-game-muted"
            }`}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </Link>
        ))}
      </div>
    </header>
  );
}
