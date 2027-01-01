import type { ReactNode } from "react";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import DashboardContentFrame from "@/components/dashboard/DashboardContentFrame";
import DashboardTopbar from "@/components/dashboard/DashboardTopbar";
import { getGeneralSettings } from "@/services/general-settings.service";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const settings = await getGeneralSettings();

  return (
    <div className="tv-admin-shell h-dvh overflow-hidden bg-[#e8edf0] text-slate-900 dark:bg-[#111722] dark:text-slate-100">
      <div className="flex h-dvh min-h-0">
        <DashboardSidebar appName={settings.nombreEmpresa} />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
          <DashboardTopbar appName={settings.nombreEmpresa} />
          <DashboardContentFrame>{children}</DashboardContentFrame>
        </div>
      </div>
    </div>
  );
}
