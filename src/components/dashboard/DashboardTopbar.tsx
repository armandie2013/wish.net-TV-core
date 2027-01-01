"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import DashboardMobileSidebar from "@/components/dashboard/DashboardMobileSidebar";
import DashboardBreadcrumbs from "@/components/dashboard/DashboardBreadcrumbs";
import { Shield, UserCircle2 } from "lucide-react";

type CurrentUser = {
  nombre: string;
  email: string;
  rol: string;
  estado: string;
  localidad?: string;
  mustChangePassword?: boolean;
};

function getTitle(pathname: string) {
  if (pathname.startsWith("/users")) return "Usuarios";
  if (pathname.startsWith("/clientes")) return "Clientes";
  if (pathname.startsWith("/planes")) return "Planes";
  if (pathname.startsWith("/canales")) return "Canales";
  if (pathname.startsWith("/playlists")) return "Playlists";
  if (pathname.startsWith("/logs")) return "Auditoría";
  if (pathname.startsWith("/configuracion")) return "Configuración";

  return "Vista general";
}

function getSubtitle(pathname: string) {
  if (pathname.startsWith("/users")) return "Gestión de usuarios del sistema";
  if (pathname.startsWith("/clientes")) return "Administración de clientes";
  if (pathname.startsWith("/planes")) return "Configuración de planes";
  if (pathname.startsWith("/canales")) return "Listado de canales IPTV";
  if (pathname.startsWith("/playlists")) return "Gestión de playlists";
  if (pathname.startsWith("/logs")) return "Eventos y registros del sistema";
  if (pathname.startsWith("/configuracion")) {
    return "Ajustes generales del sistema";
  }

  return "";
}

function formatRole(rol?: string) {
  if (!rol) return "Usuario";
  return rol.charAt(0).toUpperCase() + rol.slice(1);
}

function StatusBadge({ estado }: { estado?: string }) {
  const active = estado === "activo";

  return (
    <span
      className={[
        "inline-flex h-4 items-center rounded-full border px-1.5 text-[8px] font-semibold uppercase leading-[1.1] tracking-wide",
        active
          ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300"
          : "border-red-300 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300",
      ].join(" ")}
    >
      {estado || "—"}
    </span>
  );
}

export default function DashboardTopbar({ appName }: { appName: string }) {
  const pathname = usePathname();
  const [user, setUser] = useState<CurrentUser | null>(null);

  const title = useMemo(() => getTitle(pathname), [pathname]);
  const subtitle = useMemo(() => getSubtitle(pathname), [pathname]);

  useEffect(() => {
    let cancelled = false;

    async function loadUser() {
      try {
        const res = await fetch("/api/auth/me", {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!res.ok) return;

        const data = await res.json();

        if (!cancelled && data?.ok && data?.user) {
          setUser(data.user);
        }
      } catch {
        // noop
      }
    }

    loadUser();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <header className="shrink-0 border-b border-[#c8cbd4] bg-[#f8fafb] transition-colors dark:border-[#303b4d] dark:bg-[#1c2534]">
      <div className="flex min-h-[54px] items-center justify-between gap-2 px-3 py-1.5 sm:px-4 2xl:min-h-[54px]">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="shrink-0 lg:hidden">
            <DashboardMobileSidebar appName={appName} />
          </div>

          <div className="min-w-0">
            <p
              className="truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-[#34798b] dark:text-[#a2d1d7] lg:hidden"
              title={appName}
            >
              {appName}
            </p>

            {pathname !== "/dashboard" && <DashboardBreadcrumbs />}

            {pathname === "/dashboard" ? <div className="flex items-center gap-3 text-xs text-slate-600 dark:text-slate-300"><span>Administración</span><span className="text-slate-400">/</span><span>Vista general</span></div> : <div className="mt-0.5 flex min-w-0 items-baseline gap-2">
              <h2 className="truncate text-[15px] font-semibold tracking-tight text-slate-900 dark:text-white 2xl:text-base">
                {title}
              </h2>

              <p className="hidden truncate text-[11px] leading-tight text-slate-600 dark:text-slate-400 md:block 2xl:text-xs">
                {subtitle}
              </p>
            </div>}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 2xl:gap-2">
          {user && pathname !== "/dashboard" && (
            <div className="hidden h-9 items-center gap-2 rounded-lg border border-[#d3dde2] bg-[#f4f7f8] px-2 shadow-sm dark:border-slate-800 dark:bg-slate-950/50 md:flex">
              <div className="flex h-6 w-6 items-center justify-center rounded-full border border-[#c4dce0] bg-[#e9f2f4] text-[#34798b] dark:border-[#477786] dark:bg-[#244b59] dark:text-[#a2d1d7]">
                <UserCircle2 className="h-3.5 w-3.5" />
              </div>

              <div className="min-w-0">
                <p
                  className="max-w-[130px] truncate text-[11px] font-semibold leading-[1.15] text-slate-800 dark:text-slate-100 2xl:max-w-[160px]"
                  title={user.nombre}
                >
                  {user.nombre}
                </p>

                <div className="mt-[2px] flex items-center gap-1">
                  <span className="inline-flex h-4 items-center gap-1 rounded-full border border-slate-300 bg-slate-100 px-1.5 text-[8px] font-semibold uppercase leading-[1.1] tracking-wide text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                    <Shield className="h-2.5 w-2.5" />
                    {formatRole(user.rol)}
                  </span>

                  <StatusBadge estado={user.estado} />
                </div>
              </div>
            </div>
          )}

          <ThemeToggle />

          <form action="/api/auth/logout" method="POST">
            <button
              type="submit"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-red-200 bg-transparent px-4 text-xs font-semibold text-red-700 transition hover:bg-red-50 dark:border-red-900 dark:text-red-300 dark:hover:bg-red-950"
            >
              Salir
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}