"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

interface ChallengeActionsProps {
  challengeId: string;
  status: string;
  progress: number;
  type: string;
}

const STATUS_LABELS: Record<string, string> = {
  NOT_STARTED: "接受挑战",
  IN_PROGRESS: "标记完成",
  COMPLETED: "已完成 ✓",
  FAILED: "重新挑战",
};

export default function ChallengeActions({ challengeId, status, progress, type }: ChallengeActionsProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [currentStatus, setCurrentStatus] = useState(status);
  const router = useRouter();

  async function handleAction() {
    setLoading(true);
    setMessage("");

    try {
      if (currentStatus === "NOT_STARTED" || currentStatus === "FAILED") {
        // Accept challenge
        const res = await fetch(`/api/challenges/${challengeId}/accept`, {
          method: "POST",
        });
        const data = await res.json();
        if (res.ok) {
          setCurrentStatus("IN_PROGRESS");
          setMessage("🎯 挑战已接受！加油！");
        } else {
          setMessage(data.error ?? "操作失败");
        }
      } else if (currentStatus === "IN_PROGRESS") {
        // Complete challenge
        const res = await fetch(`/api/challenges/${challengeId}/complete`, {
          method: "POST",
        });
        const data = await res.json();
        if (res.ok) {
          setCurrentStatus("COMPLETED");
          setMessage(`🎉 挑战完成！获得 +${data.xpReward} XP 和 +${data.pointsReward} 积分！`);
          router.refresh();
        } else {
          setMessage(data.error ?? "操作失败");
        }
      }
    } catch {
      setMessage("网络错误，请重试");
    } finally {
      setLoading(false);
    }
  }

  const isCompleted = currentStatus === "COMPLETED";

  return (
    <div className="space-y-4">
      {/* Progress bar (if in progress) */}
      {currentStatus === "IN_PROGRESS" && (
        <div>
          <div className="flex justify-between text-xs text-game-muted mb-1">
            <span>进度</span>
            <span>{progress}%</span>
          </div>
          <div className="h-2 bg-game-border rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-700 to-game-cyan rounded-full transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Action button */}
      <button
        onClick={handleAction}
        disabled={loading || isCompleted}
        className={`w-full sm:w-auto px-8 py-3 font-bold rounded-xl transition-all duration-300 ${
          isCompleted
            ? "bg-green-900/30 border border-green-700/50 text-game-green cursor-default"
            : "bg-gradient-to-r from-game-purple to-purple-700 text-white hover:shadow-glow-purple hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
        }`}
      >
        {loading ? "处理中..." : STATUS_LABELS[currentStatus] ?? "接受挑战"}
      </button>

      {/* Message */}
      {message && (
        <div
          className={`text-sm px-4 py-3 rounded-lg border ${
            message.startsWith("🎉") || message.startsWith("🎯")
              ? "bg-green-900/20 border-green-700/50 text-game-green"
              : "bg-red-900/20 border-red-900/40 text-game-red"
          }`}
        >
          {message}
        </div>
      )}

      {/* Type hint */}
      {currentStatus === "IN_PROGRESS" && type === "CONFIG" && (
        <p className="text-xs text-game-muted">
          💡 按照步骤完成配置后，点击「标记完成」即可获得奖励
        </p>
      )}
      {currentStatus === "IN_PROGRESS" && type === "QUIZ" && (
        <p className="text-xs text-game-muted">
          💡 完成所有测验题后，点击「标记完成」获得奖励
        </p>
      )}
    </div>
  );
}
