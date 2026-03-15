"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "注册失败，请重试");
        setLoading(false);
        return;
      }

      await signIn("credentials", { email, password, callbackUrl: "/dashboard" });
    } catch {
      setError("网络错误，请重试");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <div className="text-5xl mb-3">🐾</div>
            <h1 className="text-2xl font-bold text-game-gold">LeagueOfClaw</h1>
          </Link>
          <p className="text-game-muted mt-1">创建你的爪士账号</p>
        </div>

        <div className="bg-game-card border border-game-border rounded-2xl p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-game-muted mb-1.5">
                爪士名称
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="你的游戏昵称"
                minLength={2}
                maxLength={20}
                className="w-full bg-game-surface border border-game-border rounded-lg px-4 py-2.5 text-game-text placeholder-game-muted/50 focus:outline-none focus:border-game-purple transition-colors"
              />
            </div>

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
                minLength={6}
                placeholder="至少6位"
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
              {loading ? "创建中..." : "开始冒险"}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-game-border text-center">
            <p className="text-sm text-game-muted">
              已有账号？{" "}
              <Link href="/login" className="text-game-purple-light hover:text-game-purple transition-colors font-medium">
                登录
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
