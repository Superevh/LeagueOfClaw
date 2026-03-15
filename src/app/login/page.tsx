"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("邮箱或密码错误");
    } else {
      router.push("/dashboard");
    }
  }

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="text-5xl mb-3">🐾</div>
            <h1 className="text-2xl font-bold text-game-gold">LeagueOfClaw</h1>
          </Link>
          <p className="text-game-muted mt-1">登录你的爪士账号</p>
        </div>

        <div className="bg-game-card border border-game-border rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-game-muted mb-1.5">
                邮箱
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="your@email.com"
                className="w-full bg-game-surface border border-game-border rounded-lg px-4 py-2.5 text-game-text placeholder-game-muted/50 focus:outline-none focus:border-game-purple transition-colors"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-game-muted mb-1.5">
                密码
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-game-surface border border-game-border rounded-lg px-4 py-2.5 text-game-text placeholder-game-muted/50 focus:outline-none focus:border-game-purple transition-colors"
              />
            </div>

            {error && (
              <div className="text-game-red text-sm bg-red-900/20 border border-red-900/40 rounded-lg px-4 py-2.5">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gradient-to-r from-game-purple to-purple-700 text-white font-bold rounded-xl hover:shadow-glow-purple transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "登录中..." : "进入战场"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-game-border text-center">
            <p className="text-sm text-game-muted">
              还没有账号？{" "}
              <Link href="/register" className="text-game-purple-light hover:text-game-purple transition-colors font-medium">
                立即注册
              </Link>
            </p>
          </div>

          {/* Demo accounts */}
          <div className="mt-4 p-3 bg-game-surface rounded-lg border border-game-border/50">
            <p className="text-xs text-game-muted text-center mb-2">演示账号</p>
            <div className="space-y-1 text-xs text-game-muted text-center">
              <p>top@leagueofclaw.dev / demo123 (王者)</p>
              <p>newbie@leagueofclaw.dev / demo123 (新手)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
