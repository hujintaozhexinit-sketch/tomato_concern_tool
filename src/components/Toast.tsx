import { MODE_META, hexToRgba, type Mode } from "../lib/pomodoro";

export interface ToastData {
  id: number;
  tone: Mode | "info";
  title: string;
  desc?: string;
}

export default function Toast({ toast }: { toast: ToastData | null }) {
  if (!toast) return null;
  const color = toast.tone === "info" ? "#f2b33d" : MODE_META[toast.tone].main;
  return (
    <div
      key={toast.id}
      role="status"
      className="animate-toast-in fixed left-1/2 top-6 z-50 flex items-center gap-3 rounded-xl border-2 border-ink/10 bg-card py-3 pl-4 pr-6 shadow-[6px_6px_0_rgba(36,49,34,0.12)]"
    >
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
        style={{ background: hexToRgba(color, 0.16) }}
      >
        <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="M2.5 8.5 6 12l7.5-8" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <div>
        <p className="text-sm font-bold leading-tight text-ink">{toast.title}</p>
        {toast.desc && <p className="mt-0.5 text-xs leading-tight text-ink/50">{toast.desc}</p>}
      </div>
    </div>
  );
}
