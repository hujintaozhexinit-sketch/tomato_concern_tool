import type { Settings } from "../lib/pomodoro";

function MinusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M2 6h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}
function PlusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden>
      <path d="M6 2v8M2 6h8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

interface StepperProps {
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
}

function Stepper({ label, value, unit, min, max, step, onChange }: StepperProps) {
  const btn =
    "flex h-8 w-8 items-center justify-center rounded-lg border-2 border-ink/12 bg-white text-ink/60 transition-all duration-150 hover:border-mode hover:bg-mode-soft hover:text-mode active:scale-90 disabled:pointer-events-none disabled:opacity-30";
  return (
    <div className="flex items-center justify-between border-b-2 border-dashed border-ink/8 py-3 last:border-0">
      <span className="text-sm font-bold text-ink/75">{label}</span>
      <div className="flex items-center gap-1.5">
        <button type="button" aria-label={`减少${label}`} className={btn} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
          <MinusIcon />
        </button>
        <span className="w-14 text-center font-num text-base font-bold text-ink">
          {value}
          <span className="ml-0.5 text-[11px] font-medium text-ink/45">{unit}</span>
        </span>
        <button type="button" aria-label={`增加${label}`} className={btn} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
          <PlusIcon />
        </button>
      </div>
    </div>
  );
}

function Toggle({ label, desc, on, onChange }: { label: string; desc: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-bold text-ink/75">{label}</p>
        <p className="mt-0.5 text-[11px] text-ink/40">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        onClick={() => onChange(!on)}
        className={`h-7 w-12 shrink-0 rounded-full border-2 p-0.5 transition-colors duration-300 ${on ? "border-mode bg-mode" : "border-ink/15 bg-ink/10"}`}
      >
        <span
          className={`block h-[18px] w-[18px] rounded-full bg-white shadow transition-transform duration-300 ${on ? "translate-x-5" : "translate-x-0"}`}
        />
      </button>
    </div>
  );
}

interface Props {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
}

export default function SettingsPanel({ settings, onChange }: Props) {
  return (
    <section className="animate-rise rounded-xl border-2 border-ink/10 bg-card p-5 shadow-[7px_7px_0_rgba(36,49,34,0.07)]" style={{ animationDelay: "0.2s" }}>
      <header className="flex items-baseline justify-between">
        <h2 className="font-display text-[22px] leading-none tracking-wide">时长设置</h2>
        <span className="text-xs font-medium text-ink/45">自动保存</span>
      </header>

      <div className="mt-3">
        <Stepper label="专注时长" value={settings.focus} unit="分" min={5} max={90} step={5} onChange={(v) => onChange({ focus: v })} />
        <Stepper label="短休息" value={settings.short} unit="分" min={1} max={30} step={1} onChange={(v) => onChange({ short: v })} />
        <Stepper label="长休息" value={settings.long} unit="分" min={5} max={60} step={5} onChange={(v) => onChange({ long: v })} />
        <Stepper label="长休息间隔" value={settings.longEvery} unit="轮" min={2} max={8} step={1} onChange={(v) => onChange({ longEvery: v })} />
        <Stepper label="每日目标" value={settings.dailyGoal} unit="个" min={1} max={20} step={1} onChange={(v) => onChange({ dailyGoal: v })} />
      </div>

      <div className="mt-2 border-t-2 border-dashed border-ink/8 pt-1">
        <Toggle label="自动开始下一轮" desc="计时结束后无缝进入下一环节" on={settings.autoStart} onChange={(v) => onChange({ autoStart: v })} />
        <Toggle label="完成提示音" desc="每个环节结束时播放轻提示" on={settings.sound} onChange={(v) => onChange({ sound: v })} />
      </div>
    </section>
  );
}
