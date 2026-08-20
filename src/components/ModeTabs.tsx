import { MODE_META, MODE_ORDER, durationOf, type Mode, type Settings } from "../lib/pomodoro";

interface Props {
  mode: Mode;
  settings: Settings;
  onChange: (m: Mode) => void;
}

export default function ModeTabs({ mode, settings, onChange }: Props) {
  const idx = MODE_ORDER.indexOf(mode);
  return (
    <div className="relative rounded-xl border-2 border-ink/10 bg-white/70 p-1.5 shadow-sm">
      <div
        className="absolute inset-y-1.5 left-1.5 rounded-lg bg-mode shadow-md transition-transform duration-300 ease-out"
        style={{ width: "calc((100% - 12px) / 3)", transform: `translateX(${idx * 100}%)` }}
      />
      <div className="relative z-10 grid grid-cols-3">
        {MODE_ORDER.map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              type="button"
              onClick={() => onChange(m)}
              className={`flex flex-col items-center gap-0.5 rounded-lg py-2.5 transition-colors duration-300 ${
                active ? "text-white" : "text-ink/50 hover:text-ink"
              }`}
            >
              <span className="text-sm font-bold sm:text-[15px]">{MODE_META[m].label}</span>
              <span className={`font-num text-[11px] leading-none ${active ? "opacity-85" : "opacity-60"}`}>
                {durationOf(settings, m)} 分
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
