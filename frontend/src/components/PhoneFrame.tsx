import type { ReactNode } from "react";

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex w-fit rounded-[2rem] bg-navy p-2 shadow-2xl">
      <div className="relative h-[844px] w-[390px] overflow-hidden rounded-[1.6rem] bg-cream">
        <div className="absolute left-1/2 top-2 z-10 h-6 w-32 -translate-x-1/2 rounded-b-2xl bg-navy" />
        <div className="h-full overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
