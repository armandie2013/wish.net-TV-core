"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export default function DashboardContentFrame({ children }: { children: ReactNode }) {
  const overview = usePathname() === "/dashboard";
  return (
    <main className={overview
      ? "min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-3 sm:px-4 sm:py-4 xl:px-5"
      : "tv-page-theme min-h-0 flex-1 overflow-hidden px-2 py-2 sm:px-3 sm:py-3 2xl:px-4 2xl:py-4"}>
      {overview ? <div className="mx-auto w-full max-w-[1680px]">{children}</div> : (
        <div className="mx-auto h-full min-h-0 w-full max-w-[1680px]">
          <div className="hidden h-full min-h-0 max-[900px]:flex">
            <div className="m-auto w-full max-w-md rounded-xl border border-slate-300 bg-white p-5 text-center dark:border-slate-800 dark:bg-slate-900">
              <h1 className="text-lg font-semibold">Pantalla no optimizada</h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Esta sección aún está optimizada para escritorio. Usá una notebook, PC o monitor.
              </p>
            </div>
          </div>
          <div className="h-full min-h-0 max-[900px]:hidden">{children}</div>
        </div>
      )}
    </main>
  );
}
