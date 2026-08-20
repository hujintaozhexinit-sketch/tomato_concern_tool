import { hexToRgba } from "../lib/pomodoro";

function TomatoShape({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <circle cx="24" cy="28" r="17" fill={color} />
      <path
        d="M24 12c-3.4 0-6.6 1.6-8.4 3.4 3-.3 5.4.8 8.4.8s5.4-1.1 8.4-.8C30.6 13.6 27.4 12 24 12Z"
        fill="#2e9258"
      />
      <path d="M24 6v7" stroke="#2e9258" strokeWidth="3" strokeLinecap="round" />
      <circle cx="17.5" cy="24" r="3.4" fill="#ffffff" opacity="0.35" />
    </svg>
  );
}

function LeafShape({ size, color }: { size: number; color: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden>
      <path
        d="M10 38C10 20 24 8 40 8c0 18-12 30-30 30Z"
        fill={color}
      />
      <path
        d="M12 36C18 26 26 18 37 11"
        stroke="#fdfbf3"
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

interface Props {
  main: string;
}

export default function AmbientBackground({ main }: Props) {
  const glowA = hexToRgba(main, 0.17);
  const glowB = hexToRgba(main, 0.1);
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      {/* 模式色氛围光 */}
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(880px 620px at 10% -10%, ${glowA}, transparent 62%), radial-gradient(760px 540px at 102% 8%, rgba(242,179,61,0.16), transparent 60%), radial-gradient(900px 720px at 68% 112%, ${glowB}, transparent 66%)`,
        }}
      />
      {/* 细点阵 */}
      <div
        className="absolute inset-0 opacity-[0.5]"
        style={{
          backgroundImage: "radial-gradient(rgba(36,49,34,0.09) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      {/* 漂浮元素 */}
      <div className="absolute left-[5%] top-[16%] opacity-50 animate-floaty" style={{ animationDuration: "11s" }}>
        <TomatoShape size={44} color={hexToRgba("#ea4a2a", 0.5)} />
      </div>
      <div
        className="absolute right-[7%] top-[22%] opacity-40 animate-floaty"
        style={{ animationDuration: "9s", animationDelay: "1.2s" }}
      >
        <LeafShape size={38} color={hexToRgba("#2e9258", 0.45)} />
      </div>
      <div
        className="absolute left-[10%] bottom-[12%] opacity-40 animate-floaty"
        style={{ animationDuration: "10s", animationDelay: "0.6s" }}
      >
        <LeafShape size={30} color={hexToRgba("#2e9258", 0.4)} />
      </div>
      <div className="absolute right-[12%] bottom-[16%] opacity-45 animate-floaty" style={{ animationDuration: "12s", animationDelay: "2s" }}>
        <TomatoShape size={32} color={hexToRgba("#ea4a2a", 0.4)} />
      </div>
      <div className="absolute left-[42%] top-[8%] h-3 w-3 rounded-full border-2 border-ink/15 animate-floaty" style={{ animationDuration: "8s" }} />
      <div
        className="absolute left-[26%] top-[58%] h-2.5 w-2.5 rounded-full border-2 border-ink/15 animate-floaty"
        style={{ animationDuration: "13s", animationDelay: "1s" }}
      />
      <div
        className="absolute right-[30%] bottom-[8%] h-4 w-4 rounded-full border-2 border-butter/60 animate-floaty"
        style={{ animationDuration: "10s", animationDelay: "0.4s" }}
      />
      {/* 颗粒噪点 */}
      <div
        className="absolute inset-0 opacity-[0.05] mix-blend-multiply"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.6'/%3E%3C/svg%3E\")",
        }}
      />
    </div>
  );
}
