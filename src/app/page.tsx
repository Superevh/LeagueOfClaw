import Link from "next/link";

export default function LandingPage() {
  const features = [
    { icon: "⚔️", title: "接受挑战", desc: "完成 OpenClaw 配置挑战，测验与连续任务，每步都有奖励" },
    { icon: "📈", title: "升级进化", desc: "积累 XP 和积分，从新手爪成长为传说级王者爪" },
    { icon: "🏆", title: "争夺排行", desc: "周榜、月榜、全服总榜，看看你能排到第几名" },
    { icon: "👥", title: "查看他人", desc: "浏览其他玩家的档案、进度和徽章，与他们比较差距" },
  ];

  return (
    <div className="min-h-screen bg-game-bg bg-game-pattern flex flex-col">
      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-20 text-center">
        {/* Logo mark */}
        <div className="mb-6 relative">
          <div className="text-8xl animate-float">🐾</div>
          <div className="absolute inset-0 bg-game-purple/20 blur-3xl rounded-full" />
        </div>

        <h1 className="text-5xl md:text-7xl font-bold mb-4 bg-gradient-to-b from-game-gold-light via-game-gold to-orange-700 bg-clip-text text-transparent leading-tight">
          LeagueOfClaw
        </h1>

        <p className="text-xl md:text-2xl text-game-purple-light font-semibold mb-3">
          爪士联盟
        </p>

        <p className="text-game-muted text-lg max-w-xl mx-auto mb-10 leading-relaxed">
          将 OpenClaw 学习之旅变成一场史诗级端游体验。
          <br />
          积分、等级、挑战、排行榜——全都有。
        </p>

        <div className="flex flex-col sm:flex-row gap-4">
          <Link
            href="/register"
            className="px-8 py-3.5 bg-gradient-to-r from-game-purple to-purple-700 text-white font-bold rounded-xl hover:shadow-glow-purple transition-all duration-300 hover:-translate-y-0.5 text-lg"
          >
            开始冒险
          </Link>
          <Link
            href="/login"
            className="px-8 py-3.5 border border-game-border bg-game-card text-game-text font-bold rounded-xl hover:border-game-purple/50 transition-all duration-300 hover:-translate-y-0.5 text-lg"
          >
            已有账号？登录
          </Link>
        </div>

        {/* Demo hint */}
        <p className="mt-4 text-xs text-game-muted">
          演示账号：top@leagueofclaw.dev / demo123
        </p>
      </div>

      {/* Features */}
      <div className="max-w-5xl mx-auto px-4 pb-20 w-full">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="bg-game-card border border-game-border rounded-xl p-5 hover:border-game-purple/40 transition-colors"
            >
              <div className="text-3xl mb-3">{f.icon}</div>
              <h3 className="font-bold text-game-text mb-1">{f.title}</h3>
              <p className="text-sm text-game-muted leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-game-border py-6 text-center text-game-muted text-sm">
        <p>
          <span className="text-game-gold font-semibold">LeagueOfClaw</span> — 让 OpenClaw 学习更有趣
        </p>
      </footer>
    </div>
  );
}
