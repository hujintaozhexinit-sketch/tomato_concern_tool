import { useMemo } from "react";
import { MODE_META, fmtClock, hexToRgba, type Mode } from "../lib/pomodoro";

interface Props {
  remainingMs: number;
  totalMs: number;
  running: boolean;
  mode: Mode;
  cycle: number;
  longEvery: number;
}

const R = 132;
const C = 2 * Math.PI * R;

export default function TimerDial({ remainingMs, totalMs, running, mode, cycle, longEvery }: Props) {
  const meta = MODE_META[mode];
  const arc = totalMs > 0 ? Math.max(0, Math.min(1, remainingMs / totalMs)) : 0;
  const theta = -Math.PI / 2 + arc * 2 * Math.PI;
  const tipX = 180 + R * Math.cos(theta);
  const tipY = 180 + R * Math.sin(theta);
  const clock = fmtClock(remainingMs);

  const ticks = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => {
        const a = (i / 60) * 2 * Math.PI - Math.PI / 2;
        const major = i % 5 === 0;
        const r1 = major ? 152 : 157;
        return {
          x1: 180 + r1 * Math.cos(a),
          y1: 180 + r1 * Math.sin(a),
          x2: 180 + 164 * Math.cos(a),
          y2: 180 + 164 * Math.sin(a),
          major,
        };
      }),
    [],
  );

  const status = running ? `${meta.label}中` : remainingMs > 0 && remainingMs < totalMs ? "已暂停" : "准备就绪";
  const subLabel =
    mode === "focus"
      ? `第 ${Math.min(cycle + 1, longEvery)} / ${longEvery} 轮 · 完成后${(cycle + 1) % longEvery === 0 ? "长休息" : "短休息"}`
      : "休息片刻 · 随后回到专注";

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[380px] select-none">
      {/* 呼吸光晕 */}
      <div
        className={`absolute inset-[8%] rounded-full blur-2xl transition-opacity duration-700 ${running ? "animate-breathe" : "opacity-35"}`}
        style={{ background: `radial-gradient(circle, ${hexToRgba(meta.main, 0.32)} 0%, transparent 68%)` }}
      />
      <svg viewBox="0 0 360 360" className="relative h-full w-full">
        {/* 外圈慢转虚线 */}
        <g className="animate-spin-slow" style={{ transformOrigin: "180px 180px" }}>
          <circle cx="180" cy="180" r="173" fill="none" stroke={hexToRgba("#243122", 0.14)} strokeWidth="1.6" strokeDasharray="3 10" strokeLinecap="round" />
        </g>
        {/* 刻度 */}
        {ticks.map((t, i) => (
          <line
            key={i}
            x1={t.x1}
            y1={t.y1}
            x2={t.x2}
            y2={t.y2}
            stroke={hexToRgba("#243122", t.major ? 0.3 : 0.13)}
            strokeWidth={t.major ? 2.6 : 1.6}
            strokeLinecap="round"
          />
        ))}
        {/* 轨道 */}
        <circle cx="180" cy="180" r={R} fill="none" stroke={hexToRgba("#243122", 0.08)} strokeWidth="15" />
        {/* 进度弧 */}
        <circle
          cx="180"
          cy="180"
          r={R}
          fill="none"
          stroke={meta.main}
          strokeWidth="15"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - arc)}
          transform="rotate(-90 180 180)"
          style={{ transition: "stroke-dashoffset 0.3s linear, stroke 0.5s ease" }}
        />
        {/* 进度端点 */}
        {arc > 0.004 && arc < 0.999 && (
          <circle cx={tipX} cy={tipY} r="9.5" fill={meta.main} stroke="#fdfbf3" strokeWidth="4" style={{ transition: "fill 0.5s ease" }} />
        )}
      </svg>

      {/* 中心信息 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
        <span
          className={`flex items-center gap-2 rounded-full border px-3.5 py-1 text-xs font-bold transition-colors duration-500 ${
            running ? "border-transparent bg-mode-soft text-mode" : "border-ink/10 bg-white/60 text-ink/50"
          }`}
        >
          <span className={`relative flex h-2 w-2 ${running ? "" : "opacity-40"}`}>
            {running && <span className="absolute inset-0 rounded-full bg-mode animate-pulse-dot" />}
            <span className="relative h-2 w-2 rounded-full bg-mode" />
          </span>
          {status}
        </span>

        <div className="font-num text-[17vw] font-extrabold leading-none tracking-tight text-ink sm:text-[76px]" style={{ fontVariantNumeric: "tabular-nums" }}>
          {clock.split("").map((ch, i) => (
            <span
              key={i}
              className={`inline-block text-center ${ch === ":" ? `w-[0.34em] ${running ? "animate-blink" : ""}` : "w-[0.62em]"}`}
            >
              {ch}
            </span>
          ))}
        </div>

        <p className="px-6 text-center text-sm font-medium text-ink/55">{subLabel}</p>
      </div>
    </div>
  );
}
