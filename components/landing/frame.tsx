import type { ReactNode } from "react";

export function Frame({ children }: { children: ReactNode }) {
  return (
    <div className="relative min-h-full overflow-x-clip">
      <div className="relative mx-auto min-h-full max-w-6xl min-[80rem]:max-w-[80rem]">
        {children}
      </div>
    </div>
  );
}

export function Band({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`relative ${className}`}>{children}</div>;
}
