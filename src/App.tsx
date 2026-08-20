import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import AmbientBackground from "./components/AmbientBackground";
import ModeTabs from "./components/ModeTabs";
import SettingsPanel from "./components/SettingsPanel";
import StatsPanel, { TomatoIcon } from "./components/StatsPanel";
import TimerDial from "./components/TimerDial";
import Toast, { type ToastData } from "./components/Toast";
import { useLocalStorage } from "./hooks/useLocalStorage";
import {
  DEFAULT_SETTINGS,
  MODE_META,
  durationOf,
  fmtClock,
  playChime,
  todayKey,
  type Mode,
  type Settings,
  type Stats,
} from "./lib/pomodoro";

const EMPTY_STATS: Stats = { days: {} };

function PlayIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 2.5v11l9-5.5-9-5.5Z" fill="currentColor" />
    </svg>
  );
}
function PauseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <rect x="3" y="2.5" width="3.6" height="11" rx="1.2" fill="currentColor" />
      <rect x="9.4" y="2.5" width="3.6" height="11" rx="1.2" fill="currentColor" />
    </svg>
  );
}
function ResetIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M13.7 1.8v3h-3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
function SkipIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M3 2.8v10.4L10.5 8 3 2.8Z" fill="currentColor" />
      <rect x="11.6" y="2.8" width="2.4" height="10.4" rx="1" fill="currentColor" />
    </svg>
  );
}

function Logo() {
  return (
    <svg width="42" height="42" viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="28" r="16.5" fill="#ea4a2a" stroke="#b93416" strokeWidth="2" />
      <path d="M24 12.5c-3.4 0-6.5 1.6-8.3 3.4 3-.3 5.3.8 8.3.8s5.3-1.1 8.3-.8c-1.8-1.8-4.9-3.4-8.3-3.4Z" fill="#2e9258" />
      <path d="M24 6v7" stroke="#2e9258" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17" cy="24" r="3.2" fill="#ffffff" opacity="0.35" />
    </svg>
  );
}

export default function App() {
  const [settings, setSettings] = useLocalStorage<Settings>("pomofocus.settings.v1", DEFAULT_SETTINGS);
  const [stats, setStats] = useLocalStorage<Stats>("pomofocus.stats.v1", EMPTY_STATS);
  const [cycle, setCycle] = useLocalStorage<number>("pomofocus.cycle.v1", 0);

  const [mode, setMode] = useState<Mode>("focus");
  const [running, setRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() => DEFAULT_SETTINGS.focus * 60000);
  const [toast, setToast] = useState<ToastData | null>(null);
  const endAtRef = useRef(0);

  const meta = MODE_META[mode];
  const totalMs = durationOf(settings, mode) * 60000;

  /* ---- 最新值引用（供稳定回调使用） ---- */
  const runningRef = useRef(running);
  runningRef.current = running;
  const remainingRef = useRef(remainingMs);
  remainingRef.current = remainingMs;
  const modeRef = useRef(mode);
  modeRef.current = mode;
  const settingsRef = useRef(settings);
  settingsRef.current = settings;
  const cycleRef = useRef(cycle);
  cycleRef.current = cycle;

  /* ---- 计时引擎 ---- */
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      const left = endAtRef.current - Date.now();
      setRemainingMs(left > 0 ? left : 0);
    }, 200);
    return () => window.clearInterval(id);
  }, [running]);

  const startSession = useCallback((m: Mode, auto: boolean) => {
    const total = durationOf(settingsRef.current, m) * 60000;
    setMode(m);
    setRemainingMs(total);
    if (auto) {
      endAtRef.current = Date.now() + total;
      setRunning(true);
    } else {
      setRunning(false);
    }
  }, []);

  const handleComplete = useCallback(() => {
    setRunning(false);
    const s = settingsRef.current;
    if (modeRef.current === "focus") {
      const key = todayKey();
      setStats((prev) => {
        const d = prev.days[key] ?? { completed: 0, focusSeconds: 0 };
        return {
          days: {
            ...prev.days,
            [key]: { completed: d.completed + 1, focusSeconds: d.focusSeconds + s.focus * 60 },
          },
        };
      });
      const newCycle = cycleRef.current + 1;
      setCycle(newCycle);
      const next: Mode = newCycle % s.longEvery === 0 ? "long" : "short";
      if (s.sound) playChime("focus");
      setToast({
        id: Date.now(),
        tone: "focus",
        title: "完成一个番茄！",
        desc: next === "long" ? "干得漂亮，奖励一个长休息" : "短休息一会儿，伸展一下吧",
      });
      startSession(next, s.autoStart);
    } else {
      if (modeRef.current === "long") setCycle(0);
      if (s.sound) playChime("break");
      setToast({ id: Date.now(), tone: modeRef.current, title: "休息结束", desc: "精神恢复了，继续专注吧" });
      startSession("focus", s.autoStart);
    }
  }, [setStats, setCycle, startSession]);

  const completeRef = useRef(handleComplete);
  completeRef.current = handleComplete;

  useEffect(() => {
    if (remainingMs === 0 && running) completeRef.current();
  }, [remainingMs, running]);

  /* 待机时同步时长设置 / 模式切换 */
  useEffect(() => {
    if (!runningRef.current) setRemainingMs(durationOf(settings, mode) * 60000);
  }, [settings, mode]);

  /* ---- 操作 ---- */
  const toggle = useCallback(() => {
    if (runningRef.current) {
      setRunning(false);
      return;
    }
    const left = remainingRef.current;
    const base = left > 0 ? left : durationOf(settingsRef.current, modeRef.current) * 60000;
    endAtRef.current = Date.now() + base;
    setRemainingMs(base);
    setRunning(true);
  }, []);

  const reset = useCallback(() => {
    setRunning(false);
    setRemainingMs(durationOf(settingsRef.current, modeRef.current) * 60000);
  }, []);

  const skip = useCallback(() => {
    const m = modeRef.current;
    const s = settingsRef.current;
    let next: Mode = "focus";
    if (m === "focus") next = cycleRef.current > 0 && cycleRef.current % s.longEvery === 0 ? "long" : "short";
    else {
      if (m === "long") setCycle(0);
      next = "focus";
    }
    startSession(next, false);
  }, [startSession, setCycle]);

  const actionsRef = useRef({ toggle, reset, skip });
  actionsRef.current = { toggle, reset, skip };

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
      if (e.code === "Space") {
        e.preventDefault();
        actionsRef.current.toggle();
      } else if (e.key === "r" || e.key === "R") actionsRef.current.reset();
      else if (e.key === "s" || e.key === "S") actionsRef.current.skip();
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  /* ---- 通知气泡自动消失 ---- */
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  /* ---- 首次访问欢迎 ---- */
  const welcomedRef = useRef(false);
  useEffect(() => {
    if (welcomedRef.current) return;
    welcomedRef.current = true;
    if (Object.keys(stats.days).length === 0) {
      setToast({ id: Date.now(), tone: "info", title: "欢迎使用番茄专注", desc: "数据仅保存在此浏览器，刷新也不丢失" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---- 标题栏倒计时 ---- */
  useEffect(() => {
    document.title = running
      ? `${fmtClock(remainingMs)} · ${meta.label}中 — 番茄专注`
      : "番茄专注 · 保持专注的节奏";
  }, [running, remainingMs, meta.label]);

  const todayCount = stats.days[todayKey()]?.completed ?? 0;
  const pausedMid = !running && remainingMs > 0 && remainingMs < totalMs;
  const primaryLabel = running ? "暂停" : pausedMid ? "继续" : meta.verb;

  const kbd = "rounded-md border border-ink/15 bg-white px-1.5 py-0.5 font-num text-[10px] font-bold text-ink/55";

  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ "--mode": meta.main, "--mode-soft": meta.soft, "--mode-deep": meta.deep } as CSSProperties}
    >
      <AmbientBackground main={meta.main} />
      <Toast toast={toast} />

      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-14 pt-7 sm:px-8">
        {/* 页头 */}
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="animate-floaty" style={{ animationDuration: "6s" }}>
              <Logo />
            </div>
            <div>
              <h1 className="font-display text-[27px] leading-none tracking-wide text-ink">番茄专注</h1>
              <p className="mt-1.5 font-num text-[10px] font-semibold tracking-[0.3em] text-ink/40">
                POMODORO · 保持专注的节奏
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-full border-2 border-ink/10 bg-card px-4 py-2 shadow-sm">
              <TomatoIcon filled={todayCount > 0} size={18} />
              <span className="font-num text-base font-extrabold leading-none text-ink">{todayCount}</span>
              <span className="text-xs font-medium text-ink/45">个 · 今日</span>
            </div>
            <div className="hidden rounded-full border-2 border-ink/10 bg-card px-4 py-2 text-xs font-bold text-ink/55 shadow-sm sm:block">
              {new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date())}
            </div>
          </div>
        </header>

        <main className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* 计时主舞台 */}
          <section
            className="animate-rise rounded-[22px] border-2 border-ink/10 bg-card p-5 transition-shadow duration-700 sm:p-8"
            style={{ boxShadow: "10px 10px 0 var(--mode-soft)" }}
          >
            <ModeTabs mode={mode} settings={settings} onChange={(m) => startSession(m, false)} />

            <div className="mt-7">
              <TimerDial
                remainingMs={remainingMs}
                totalMs={totalMs}
                running={running}
                mode={mode}
                cycle={cycle}
                longEvery={settings.longEvery}
              />
            </div>

            {/* 控制区 */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={toggle}
                className="flex items-center gap-2.5 rounded-full border-2 border-ink bg-mode px-11 py-4 font-display text-xl tracking-[0.15em] text-white transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--mode-deep)] active:translate-y-0.5 active:shadow-[2px_2px_0_var(--mode-deep)] sm:px-14"
                style={{ boxShadow: "5px 5px 0 var(--mode-deep)" }}
              >
                {running ? <PauseIcon /> : <PlayIcon />}
                {primaryLabel}
              </button>
              <button
                type="button"
                onClick={reset}
                className="flex items-center gap-2 rounded-full border-2 border-ink/15 bg-white/70 px-5 py-3.5 text-sm font-bold text-ink/55 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:text-ink active:translate-y-0.5"
              >
                <ResetIcon />
                重置
              </button>
              <button
                type="button"
                onClick={skip}
                className="flex items-center gap-2 rounded-full border-2 border-ink/15 bg-white/70 px-5 py-3.5 text-sm font-bold text-ink/55 transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:text-ink active:translate-y-0.5"
              >
                <SkipIcon />
                跳过
              </button>
            </div>

            <p className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-center text-[11px] text-ink/40">
              <span className="flex items-center gap-1.5">
                <kbd className={kbd}>空格</kbd> 开始 / 暂停
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className={kbd}>R</kbd> 重置
              </span>
              <span className="flex items-center gap-1.5">
                <kbd className={kbd}>S</kbd> 跳过
              </span>
            </p>
          </section>

          {/* 侧栏 */}
          <div className="flex flex-col gap-6">
            <StatsPanel
              stats={stats}
              settings={settings}
              cycle={cycle}
              mode={mode}
              onClear={() => {
                setStats({ days: {} });
                setCycle(0);
                if (settings.sound) playChime("info");
                setToast({ id: Date.now(), tone: "info", title: "统计数据已清空", desc: "从今天开始重新积累" });
              }}
            />
            <SettingsPanel settings={settings} onChange={(patch) => setSettings((s) => ({ ...s, ...patch }))} />
          </div>
        </main>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 border-t-2 border-dashed border-ink/10 pt-5 text-xs text-ink/40">
          <p>经典番茄工作法：每完成 {settings.longEvery} 个番茄，享受一次长休息</p>
          <p className="font-num font-semibold tracking-wide">STAY FOCUSED · 本地存储 · 无需账号</p>
        </footer>
      </div>
    </div>
  );
}
