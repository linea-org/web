import type { Ref } from "react";

export function Cursor({ ref }: { ref: Ref<HTMLDivElement> }) {
  return (
    <div ref={ref} className="scene-cursor">
      <div style={{ transformOrigin: "0 0" }}>
        <svg viewBox="0 0 17 24" className="desk-only h-[25px] w-[18px] drop-shadow-[0_1.5px_1.5px_rgb(0_0_0/0.35)]">
          <path d="M1 1v17.2l4.1-3.9 2.7 6.5 3-1.3-2.7-6.3h5.7L1 1Z" fill="#000" stroke="#fff" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
        <span data-name className="desk-only absolute top-[22px] left-[13px] rounded-md bg-[#b04e27] px-1.5 text-[12px] leading-[18px] font-medium whitespace-nowrap text-white">
          Maya
        </span>
        <span className="phone-only absolute! size-9 -translate-1/2 rounded-full border-2 border-white/80 bg-[#3a3a44]/35 shadow-[0_1px_6px_rgb(0_0_0/0.3)]" />
      </div>
    </div>
  );
}
