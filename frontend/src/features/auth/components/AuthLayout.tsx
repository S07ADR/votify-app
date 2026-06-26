import type { ReactNode } from "react";

interface Props {
  leftPanel: ReactNode;
  children: ReactNode;
}

export default function AuthLayout({ leftPanel, children }: Props) {
  return (
    <div className="flex w-full h-[90vh] max-h-[850px] overflow-hidden bg-white">
      <div className="relative hidden w-1/2 flex-col bg-zinc-950 p-10 text-white lg:flex">
        <div className="absolute top-0 left-0 h-full w-full bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-orange-500/20 via-zinc-950 to-zinc-950" />
        <div className="relative z-10 text-4xl font-bold">
          <span className="text-orange-500">V</span>
          <span>otify</span>
        </div>
        <div className="relative z-10 flex flex-col gap-8 px-4 flex-1 justify-center pt-16">
          {leftPanel}
        </div>
      </div>

      <div className="flex w-full flex-col justify-center p-8 lg:w-1/2 sm:p-12 xl:p-16 overflow-y-auto">
        <div className="mx-auto w-full max-w-lg space-y-8">
          {children}
        </div>
      </div>
    </div>
  );
}
