import { useEffect, useRef, useState } from "react";
import { last7Days, todayKey, fmtMinutes, type Mode, type Settings, type Stats } from "../lib/pomodoro";

/* 数字滚动 */
function useCountUp(target: number) {
  const [v, setV] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const from = prev.current;
    prev.current = target;
    if (from === target) return;
    const t0 = performance.now();
    const dur = 550;
    let raf = 0;
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setV(Math.round(from + (target - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return v;
}

export function TomatoIcon({ filled, size = 20 }: { filled: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle
        cx="12"
        cy="14"
        r="8.2"
        fill={filled ? "#ea4a2a" : "rgba(36,49,34,0.05)"}
        stroke={filled ? "#b93416" : "rgba(36,49,34,0.25)"}
        strokeWidth="1.6"
        style={{ transition: "fill 0.4s ease" }}
      />
      <path
        d="M12 5.5c-1.8 0-3.4.9-4.3 1.8 1.5-.1 2.7.5 4.3.5s2.8-.6 4.3-.5c-.9-.9-2.5-1.8-4.3-1.8Z"
        fill={filled ? "#2e9258" : "rgba(36,49,34,0.25)"}
        style={{ transition: "fill 0.4s ease" }}
      />
      <path d="M12 2.6v3" stroke={filled ? "#2e9258" : "rgba(36,49,34,0.25)"} strokeWidth="1.8" strokeLinecap="round" />
      {filled && <circle cx="8.8" cy="12" r="1.6" fill="#ffffff" opacity="0.4" />}
    </svg>
  );
}

interface Props {
  stats: Stats;
  settings: Settings;
  cycle: number;
  mode: Mode;
  onClear: () => void;
}

export default function StatsPanel({ stats, settings, cycle, mode, onClear }: Props) {
  const today = stats.days[todayKey()] ?? { completed: 0, focusSeconds: 0 };
  const week = last7Days(stats);
  const maxMin = Math.max(...week.map((d) => d.minutes), 30);

  const completedAnim = useCountUp(today.completed);
  const minutesAnim = useCountUp(Math.round(today.focusSeconds / 60));

  const filledDots = mode === "long" ? settings.longEvery : cycle % settings.longEvery;

  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 2600);
    return () => clearTimeout(t);
  }, [armed]);

  const dateLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "long" }).format(new Date());

  return (
    <section className="animate-rise rounded-xl border-2 border-ink/10 bg-card p-5 shadow-[7px_7px_0_rgba(36,49,34,0.07)]" style={{ animationDelay: "0.1s" }}>
      <header className="flex items-baseline justify-between">
        <h2 className="font-display text-[22px] leading-none tracking-wide">今日专注</h2>
        <span className="text-xs font-medium text-ink/45">{dateLabel}</span>
      </header>

      {/* 完成番茄 */}
      <div className="mt-5 flex items-end justify-between gap-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span key={today.completed} className="animate-pop inline-block font-num text-[52px] font-extrabold leading-none text-tomato">
              {completedAnim}
            </span>
            <span className="text-sm font-bold text-ink/60">个番茄</span>
          </div>
          <p className="mt-1.5 text-xs text-ink/45">
            目标 {settings.dailyGoal} 个 · 已专注 <b className="font-num text-ink/70">{fmtMinutes(minutesAnim)}</b>
          </p>
        </div>
        <div className="flex max-w-[132px] flex-wrap justify-end gap-1 pb-1">
          {Array.from({ length: Math.min(settings.dailyGoal, 12) }, (_, i) => (
            <TomatoIcon key={i} filled={i < today.completed} size={19} />
          ))}
          {today.completed > settings.dailyGoal && (
            <span className="ml-1 self-center font-num text-xs font-bold text-tomato">+{today.completed - settings.dailyGoal}</span>
          )}
        </div>
      </div>

      {/* 目标进度条 */}
      <div className="mt-4 h-2.5 overflow-hidden rounded-full border border-ink/10 bg-ink/5">
        <div
          className="h-full rounded-full bg-tomato transition-[width] duration-700 ease-out"
          style={{ width: `${Math.min(100, (today.completed / settings.dailyGoal) * 100)}%` }}
        />
      </div>

      {/* 当前轮次 */}
      <div className="mt-5 flex items-center justify-between rounded-lg bg-ink/[0.04] px-4 py-3">
        <span className="text-sm font-bold text-ink/70">距长休息</span>
        <div className="flex items-center gap-2">
          {Array.from({ length: settings.longEvery }, (_, i) => (
            <span
              key={i}
              className="h-3 w-3 rounded-full border-2 transition-colors duration-300"
              style={
                i < filledDots
                  ? { background: "var(--mode)", borderColor: "var(--mode)" }
                  : { borderColor: "rgba(36,49,34,0.25)" }
              }
            />
          ))}
          <span className="ml-1 font-num text-xs font-bold text-ink/55">
            {filledDots}/{settings.longEvery}
          </span>
        </div>
      </div>

      {/* 近 7 日 */}
      <div className="mt-5 border-t-2 border-dashed border-ink/10 pt-4">
        <div className="flex items-baseline justify-between">
          <h3 className="text-sm font-bold text-ink/70">近 7 天</h3>
          <span className="text-[11px] text-ink/40">专注分钟数</span>
        </div>
        <div className="mt-3 flex h-24 items-end gap-2">
          {week.map((d, i) => (
            <div key={d.key} className="group relative flex h-full flex-1 flex-col justify-end">
              <span className="pointer-events-none absolute -top-8 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-ink px-2 py-1 font-num text-[11px] font-bold text-card opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                {d.minutes} 分
              </span>
              <div
                className={`animate-bar w-full rounded-t-[5px] transition-colors duration-300 ${
                  d.isToday ? "bg-mode" : d.minutes > 0 ? "bg-ink/20 group-hover:bg-ink/35" : "bg-ink/8 group-hover:bg-ink/15"
                }`}
                style={{
                  height: `${d.minutes > 0 ? Math.max(10, (d.minutes / maxMin) * 100) : 4}%`,
                  animationDelay: `${i * 55}ms`,
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex gap-2">
          {week.map((d) => (
            <span key={d.key} className={`flex-1 text-center text-[11px] ${d.isToday ? "font-bold text-mode" : "text-ink/40"}`}>
              {d.label}
            </span>
          ))}
        </div>
      </div>

      {/* 清空 */}
      <div className="mt-4 flex items-center justify-between border-t-2 border-dashed border-ink/10 pt-3.5">
        <p className="text-[11px] leading-relaxed text-ink/40">
          数据仅保存在
          <br />
          此浏览器本地
        </p>
        <button
          type="button"
          onClick={() => {
            if (armed) {
              onClear();
              setArmed(false);
            } else setArmed(true);
          }}
          className={`rounded-lg border-2 px-3 py-1.5 text-xs font-bold transition-all duration-200 active:translate-y-0.5 ${
            armed
              ? "border-tomato bg-tomato text-white shadow-[3px_3px_0_#b93416]"
              : "border-ink/15 bg-white/60 text-ink/50 hover:border-tomato hover:text-tomato"
          }`}
        >
          {armed ? "再点一次确认" : "清空数据"}
        </button>
      </div>
    </section>
  );
}
