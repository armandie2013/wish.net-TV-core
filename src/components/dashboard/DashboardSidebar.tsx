"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronDown,
  Tv,
  Database,
  FileText,
  Layers3,
  LayoutDashboard,
  MapPin,
  Radio,
  Server,
  Settings,
  SlidersHorizontal,
  Users,
} from "lucide-react";

type NavChild = {
  label: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
};

type NavGroup = {
  label: string;
  items: NavChild[];
};

export const navGroups: NavGroup[] = [
  {
    label: "",
    items: [{ label: "Vista general", href: "/dashboard", icon: LayoutDashboard }],
  },
  {
    label: "Administración",
    items: [
      { label: "Usuarios", href: "/users", icon: Users },
      { label: "Planes", href: "/planes", icon: Layers3 },
    ],
  },
  {
    label: "IPTV",
    items: [{ label: "Canales", href: "/canales", icon: Radio }],
  },
  {
    label: "Sistema",
    items: [{ label: "Auditoría", href: "/logs", icon: FileText }],
  },
];

export const configItems: NavChild[] = [
  {
    label: "Fuentes M3U",
    href: "/configuracion/m3u-sources",
    icon: Database,
  },
  {
    label: "General",
    href: "/configuracion/general",
    icon: SlidersHorizontal,
  },
  {
    label: "Streaming",
    href: "/configuracion/streaming",
    icon: Server,
  },
  {
    label: "Localidades",
    href: "/configuracion/localidades",
    icon: MapPin,
  },
  {
    label: "Acceso IPTV",
    href: "/configuracion/acceso-iptv",
    icon: Settings,
  },
];

export function isActivePath(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function groupHasActive(pathname: string, items: NavChild[]) {
  return items.some((item) => isActivePath(pathname, item.href));
}

function itemClass(active: boolean) {
  return [
    "group flex h-9 items-center rounded-md border px-2.5 text-sm font-medium leading-[1.25] transition",
    active
      ? "border-violet-200 bg-violet-100 text-violet-800 dark:border-[#477786] dark:bg-[#34798b] dark:text-white"
      : "border-transparent text-slate-800 hover:border-slate-300 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-300 dark:hover:border-slate-800 dark:hover:bg-[#244b59] dark:hover:text-white",
  ].join(" ");
}

function subItemClass(active: boolean) {
  return [
    "group flex h-9 items-center rounded-md border px-2 text-xs font-medium leading-[1.25] transition",
    active
      ? "border-violet-200 bg-violet-100 text-violet-800 dark:border-[#477786] dark:bg-[#34798b] dark:text-white"
      : "border-transparent text-slate-700 hover:border-slate-300 hover:bg-slate-200/70 hover:text-slate-900 dark:text-slate-400 dark:hover:border-slate-800 dark:hover:bg-[#244b59] dark:hover:text-white",
  ].join(" ");
}

type SidebarContentProps = {
  onNavigate?: () => void;
  appName: string;
};

export function DashboardSidebarContent({
  onNavigate,
  appName,
}: SidebarContentProps) {
  const pathname = usePathname();
  const [user, setUser] = useState<{nombre:string;rol:string} | null>(null);
  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", {credentials:"include",cache:"no-store"})
      .then(res => res.ok ? res.json() : null)
      .then(data => { if (!cancelled && data?.ok && data.user) setUser(data.user); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, []);

  const [configOpen, setConfigOpen] = useState(
    pathname.startsWith("/configuracion")
  );

  const configActive = groupHasActive(pathname, configItems);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex shrink-0 items-center gap-2.5 px-4 py-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#34798b] text-white">
          <Tv className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <h1 title={appName} className="truncate text-sm font-semibold tracking-tight text-slate-900 dark:text-white">{appName}</h1>
          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-300">TV Core · IPTV</p>
        </div>
      </div>

      <nav className="sidebar-scroll min-h-0 flex-1 overflow-y-auto px-3 py-3">
        <div className="space-y-3">
          {navGroups.map((group) => {
            const activeGroup = groupHasActive(pathname, group.items);

            return (
              <div key={group.label}>
                <div className={group.label ? "mb-1 flex items-center justify-between px-1.5" : "hidden"}>
                  <span className="text-[11px] font-medium uppercase leading-[1.3] tracking-[0.13em] text-slate-500 dark:text-slate-400">
                    {group.label}
                  </span>

                  <ChevronDown
                    className={[
                      "h-3 w-3 transition",
                      activeGroup
                        ? "text-violet-600 dark:text-[#a2d1d7]"
                        : "text-slate-400 dark:text-slate-500",
                    ].join(" ")}
                  />
                </div>

                <div className="space-y-1">
                  {group.items.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={itemClass(active)}
                      >
                        <Icon
                          className={[
                            "mr-2.5 h-4 w-4 shrink-0 transition",
                            active
                              ? "text-violet-600 dark:text-[#a2d1d7]"
                              : "text-slate-500 group-hover:text-violet-600 dark:text-slate-400 dark:group-hover:text-[#a2d1d7]",
                          ].join(" ")}
                        />

                        <span className="truncate pb-[1px]">{item.label}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div>
            <div className="mb-1 flex items-center justify-between px-1.5">
              <span className="text-[11px] font-medium uppercase leading-[1.3] tracking-[0.13em] text-slate-500 dark:text-slate-400">
                Configuración
              </span>

              <button
                type="button"
                onClick={() => setConfigOpen((prev) => !prev)}
                className="rounded-md p-1 text-slate-500 hover:bg-slate-200 hover:text-violet-600 dark:text-slate-400 dark:hover:bg-[#244b59] dark:hover:text-[#a2d1d7]"
                aria-label="Abrir o cerrar configuración"
              >
                <ChevronDown
                  className={[
                    "h-3 w-3 transition",
                    configOpen ? "rotate-180" : "",
                    configActive
                      ? "text-violet-600 dark:text-[#a2d1d7]"
                      : "text-slate-400 dark:text-slate-500",
                  ].join(" ")}
                />
              </button>
            </div>

            <div className="space-y-1">
              <button
                type="button"
                onClick={() => setConfigOpen((prev) => !prev)}
                className={[itemClass(configActive), "w-full text-left"].join(
                  " "
                )}
              >
                <Settings
                  className={[
                    "mr-2.5 h-4 w-4 shrink-0",
                    configActive
                      ? "text-violet-600 dark:text-[#a2d1d7]"
                      : "text-slate-500 group-hover:text-violet-600 dark:text-slate-400 dark:group-hover:text-[#a2d1d7]",
                  ].join(" ")}
                />

                <span className="truncate pb-[1px]">Configuración</span>
              </button>

              {configOpen && (
                <div className="ml-3 space-y-1 border-l border-slate-300 pl-2.5 dark:border-slate-800">
                  {configItems.map((item) => {
                    const active = isActivePath(pathname, item.href);
                    const Icon = item.icon;

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={onNavigate}
                        className={subItemClass(active)}
                      >
                        <Icon
                          className={[
                            "mr-2 h-3 w-3 shrink-0",
                            active
                              ? "text-violet-600 dark:text-[#a2d1d7]"
                              : "text-slate-500 group-hover:text-violet-600 dark:text-slate-400 dark:group-hover:text-[#a2d1d7]",
                          ].join(" ")}
                        />

                        <span className="truncate pb-[1px]">
                          {item.label}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </nav>
      {user && <div className="mx-3 flex shrink-0 items-center gap-2 border-t border-[#42606a] py-4 text-white"><span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#34798b] text-xs">{user.nombre.trim().split(/\s+/).slice(0,2).map(n=>n[0]).join("").toUpperCase()}</span><div className="min-w-0"><p className="truncate text-xs font-medium" title={user.nombre}>{user.nombre}</p><p className="truncate text-[11px] text-slate-300">{user.rol==="admin"?"Administrador":user.rol}</p></div></div>}
    </div>
  );
}

export default function DashboardSidebar({ appName }: { appName: string }) {
  return (
    <aside className="dark hidden h-dvh min-h-0 w-[220px] shrink-0 border-r border-slate-200 bg-white transition-colors dark:border-slate-800 dark:bg-[#183845] lg:flex lg:flex-col 2xl:w-[220px]">
      <DashboardSidebarContent appName={appName} />
    </aside>
  );
}