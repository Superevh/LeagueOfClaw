interface StatsCardProps {
  icon: string;
  label: string;
  value: string | number;
  color?: string;
  sub?: string;
}

export default function StatsCard({ icon, label, value, color = "text-game-text", sub }: StatsCardProps) {
  return (
    <div className="bg-game-card border border-game-border rounded-xl p-4 flex items-center gap-4">
      <div className="text-3xl">{icon}</div>
      <div>
        <div className={`text-xl font-bold ${color}`}>{value}</div>
        <div className="text-xs text-game-muted">{label}</div>
        {sub && <div className="text-xs text-game-muted mt-0.5">{sub}</div>}
      </div>
    </div>
  );
}
