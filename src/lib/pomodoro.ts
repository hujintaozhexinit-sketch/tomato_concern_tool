export type Mode = "focus" | "short" | "long";

export interface Settings {
  focus: number; // 分钟
  short: number;
  long: number;
  longEvery: number; // 每几轮进入长休息
  dailyGoal: number; // 每日目标番茄数
  autoStart: boolean;
  sound: boolean;
}

export interface DayStat {
  completed: number;
  focusSeconds: number;
}

export interface Stats {
  days: Record<string, DayStat>;
}

export const DEFAULT_SETTINGS: Settings = {
  focus: 25,
  short: 5,
  long: 15,
  longEvery: 4,
  dailyGoal: 8,
  autoStart: false,
  sound: true,
};

export interface ModeMeta {
  label: string;
  verb: string;
  main: string;
  soft: string;
  deep: string;
}

export const MODE_META: Record<Mode, ModeMeta> = {
  focus: {
    label: "专注",
    verb: "开始专注",
    main: "#ea4a2a",
    soft: "#fbe2d9",
    deep: "#b93416",
  },
  short: {
    label: "短休息",
    verb: "开始休息",
    main: "#2e9258",
    soft: "#dcede0",
    deep: "#1e6b3e",
  },
  long: {
    label: "长休息",
    verb: "开始休息",
    main: "#2f7fb5",
    soft: "#dceaf4",
    deep: "#20608c",
  },
};

export const MODE_ORDER: Mode[] = ["focus", "short", "long"];

export const durationOf = (s: Settings, m: Mode): number =>
  m === "focus" ? s.focus : m === "short" ? s.short : s.long;

/* ---------- 日期工具 ---------- */
export const todayKey = (d: Date = new Date()): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

export const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

export interface WeekDay {
  key: string;
  label: string;
  minutes: number;
  isToday: boolean;
}

export function last7Days(stats: Stats): WeekDay[] {
  const out: WeekDay[] = [];
  const now = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const key = todayKey(d);
    out.push({
      key,
      label: i === 0 ? "今天" : WEEKDAYS[d.getDay()],
      minutes: Math.round((stats.days[key]?.focusSeconds ?? 0) / 60),
      isToday: i === 0,
    });
  }
  return out;
}

/* ---------- 格式化 ---------- */
export function fmtClock(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function fmtMinutes(minutes: number): string {
  if (minutes <= 0) return "0 分钟";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} 分钟`;
  if (m === 0) return `${h} 小时`;
  return `${h} 小时 ${m} 分`;
}

export function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/* ---------- 提示音（WebAudio，无外部资源） ---------- */
let audioCtx: AudioContext | null = null;

function tone(
  ctx: AudioContext,
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType = "sine",
  peak = 0.16,
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + start);
  gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + dur);
  osc.connect(gain).connect(ctx.destination);
  osc.start(ctx.currentTime + start);
  osc.stop(ctx.currentTime + start + dur + 0.05);
}

export function playChime(kind: "focus" | "break" | "info") {
  try {
    audioCtx = audioCtx ?? new AudioContext();
    const ctx = audioCtx;
    if (ctx.state === "suspended") void ctx.resume();
    if (kind === "focus") {
      tone(ctx, 659.25, 0, 0.22, "sine");
      tone(ctx, 880, 0.18, 0.3, "sine");
      tone(ctx, 1318.5, 0.36, 0.4, "triangle", 0.1);
    } else if (kind === "break") {
      tone(ctx, 523.25, 0, 0.2, "sine");
      tone(ctx, 392, 0.16, 0.32, "sine");
    } else {
      tone(ctx, 587.33, 0, 0.14, "sine", 0.1);
    }
  } catch {
    /* 音频不可用时静默 */
  }
}
