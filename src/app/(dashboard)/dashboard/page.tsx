"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Users, Tv, Server, ArrowUpRight, Search, Play } from "lucide-react";
import Link from "next/link";
import "./dashboard.css";

type OnlineUser = {
  _id: string;
  nombre: string;
  email: string;
  rol?: string;
  estado?: string;
  localidad?: string;
  lastSeen: string | null;
};

type AccountDevice = {
  deviceId: string;
  ip: string;
  channelName: string;
  strategy: string;
  nodeCode: string;
  nodeName: string;
  lastSeenAt: string | null;
};

type AccountConnection = {
  _id: string;
  nombre: string;
  email: string;
  rol: string;
  estado: string;
  localidad?: string;
  plan?: string;
  conexionesPermitidas: number;
  conexionesActivas: number;
  alLimite: boolean;
  lastSeen: string | null;
  devices: AccountDevice[];
};

type RecentLog = {
  _id: string;
  action: string;
  message: string;
  actorName: string | null;
  actorEmail: string | null;
  createdAt: string | null;
};

type Stats = {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  onlineUsers: number;
  conexionesPermitidasTotal: number;
  conexionesActivasTotal: number;
  cuentasAlLimite: number;
  streamsActivos: number;
  onlineUsersList: OnlineUser[];
  recentLogs: RecentLog[];
  connectionsByAccount: AccountConnection[];
};

type StreamingNodeDashboard = {
  _id: string;
  nombre?: string;
  codigo: string;
  tipo: string;
  host?: string;
  puerto?: number;
  estado?: string;
  habilitado?: boolean;
  healthStatus?: string;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [nodes, setNodes] = useState<StreamingNodeDashboard[]>([]);
  const [error, setError] = useState("");
  const [nodesError, setNodesError] = useState("");
  const [nodesLoaded, setNodesLoaded] = useState(false);
  const [updatedAt, setUpdatedAt] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [accountFilter, setAccountFilter] = useState<"all" | "active" | "limit">("all");

  async function loadStats() {
    try {
      const res = await fetch("/api/dashboard", {
        credentials: "include",
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Error al cargar dashboard");
        return;
      }

      if (data.ok && data.stats) {
        setStats(data.stats);
        setUpdatedAt(new Date().toISOString());
        setError("");
      } else {
        setError(data?.message || "No se pudo cargar el dashboard.");
      }
    } catch {
      setError("No se pudo conectar con /api/dashboard");
    }
  }

  async function loadNodes() {
    try {
      const res = await fetch("/api/configuracion/streaming", {
        credentials: "include",
        cache: "no-store",
      });

      const data = await res.json();

      if (res.ok && data?.ok && Array.isArray(data.nodes)) {
        setNodes(data.nodes);
        setNodesLoaded(true);
        setNodesError("");
      } else {
        setNodesError("No se pudo actualizar el estado de los nodos.");
      }
    } catch {
      setNodesError("No se pudo actualizar el estado de los nodos.");
    }
  }

  async function sendHeartbeat() {
    try {
      await fetch("/api/presence", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
    } catch {}
  }

  useEffect(() => {
    sendHeartbeat();
    loadStats();
    loadNodes();

    const heartbeatInterval = setInterval(sendHeartbeat, 60_000);
    const statsInterval = setInterval(loadStats, 15_000);
    const nodesInterval = setInterval(loadNodes, 45_000);

    return () => {
      clearInterval(heartbeatInterval);
      clearInterval(statsInterval);
      clearInterval(nodesInterval);
    };
  }, []);

  const sortedAccounts = useMemo(() => {
    const accounts = stats?.connectionsByAccount ?? [];

    return [...accounts].sort((a, b) => {
      if (a.alLimite && !b.alLimite) return -1;
      if (!a.alLimite && b.alLimite) return 1;

      if (a.conexionesActivas !== b.conexionesActivas) {
        return b.conexionesActivas - a.conexionesActivas;
      }

      return a.nombre.localeCompare(b.nombre, "es");
    });
  }, [stats]);

  const sortedNodes = useMemo(() => {
    const priority: Record<string, number> = {
      origin: 0,
      edge: 1,
    };

    return [...nodes].sort((a, b) => {
      const pa = priority[String(a.tipo || "").toLowerCase()] ?? 99;
      const pb = priority[String(b.tipo || "").toLowerCase()] ?? 99;

      if (pa !== pb) return pa - pb;

      return String(a.codigo || "").localeCompare(String(b.codigo || ""), "es");
    });
  }, [nodes]);

  const usagePercent = stats
    ? Math.round(
        (stats.conexionesActivasTotal /
          Math.max(stats.conexionesPermitidasTotal || 1, 1)) *
          100
      )
    : 0;

  const offlineNodes = sortedNodes.filter(
    (node) => String(node.healthStatus || "").toLowerCase() === "offline"
  ).length;

  const onlineNodes = sortedNodes.filter(
    (node) => String(node.healthStatus || "").toLowerCase() === "online"
  ).length;
  const filteredAccounts = sortedAccounts.filter((account) =>
    [account.nombre, account.email, account.plan, account.localidad,
      ...account.devices.map((device) => device.channelName)]
      .some((value) => (value || "").toLowerCase().includes(query.trim().toLowerCase()))
  );

  const visibleAccounts = filteredAccounts.filter(account => accountFilter === "all" || (accountFilter === "active" ? account.conexionesActivas > 0 : account.alLimite));
  const nodeStatusAvailable = nodesLoaded && !nodesError;
  return (
    <div className="tv-dashboard space-y-4 pb-6">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-4">
        <div><h1 className="text-[28px] font-bold tracking-tight leading-tight">Vista general</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Reproducciones, usuarios y disponibilidad de la red</p></div>
        <div className="live-update" aria-live="polite"><span className={`update-dot ${error?"failed":""}`}/>{error?"Actualización interrumpida":updatedAt?`Actualizado a las ${formatTime(updatedAt)}`:"Cargando datos"}</div>
      </div>
      {(error||nodesError)&&<div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">{[error,nodesError].filter(Boolean).join(" ")}</div>}
      <div className="tv-grid grid items-start gap-4 xl:grid-cols-[minmax(0,20fr)_minmax(310px,7fr)]">
        <div className="grid min-w-0 gap-4 content-start">
        <section className="broadcast-card">
          <div className="broadcast-left">
            <div className="flex items-center gap-2 text-sm font-medium text-[#dbe7ec]"><Play className="h-4 w-4 fill-current"/> Reproducciones en curso</div>
            <div className="mt-3 flex items-baseline gap-2"><span className="broadcast-number">{stats?.conexionesActivasTotal??"—"}</span><span className="text-xl text-[#a7c4cd]">/ {stats?.conexionesPermitidasTotal??"—"}</span></div>
            <div className="mt-4 max-w-[280px]">
              <div className="flex justify-between text-xs text-[#dbe7ec]"><span>Capacidad utilizada</span><span>{stats?`${usagePercent}%`:"—"}</span></div>
              <div className="broadcast-track mt-2" role="progressbar" aria-label="Capacidad de conexiones utilizada" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stats ? Math.min(usagePercent, 100) : undefined}><div className={`broadcast-fill ${usagePercent>=90?"capacity-critical":""}`} style={{width:`${Math.min(usagePercent,100)}%`}}/></div>
            </div>
          </div>
          <div className="broadcast-side">
            <div><p className="text-xs text-[#b5ccd2]">Usuarios en línea</p><div className="mt-1 flex items-baseline gap-2"><span className="text-[32px] font-semibold leading-none">{stats?.onlineUsers??"—"}</span><span className="text-sm text-[#b5ccd2]">de {stats?.totalUsers??"—"}</span></div></div>
            <div className="broadcast-separator"/>
            <button type="button" onClick={()=>{setAccountFilter("limit");setQuery("");}} className="block text-left"><p className="text-xs text-[#b5ccd2]">Cuentas al límite</p><div className="mt-1 flex items-center gap-2"><span className="text-[26px] leading-none font-semibold text-[#ffc08e]">{stats?.cuentasAlLimite??"—"}</span><span className="text-xs text-[#ebd0b8]">Ver cuentas <ArrowUpRight className="inline h-3 w-3"/></span></div></button>
          </div>
        </section>
        <Panel title="Conexiones por cuenta" icon={<Tv/>} action={<span className="text-xs text-slate-500">{stats ? `${visibleAccounts.length} cuentas` : "—"}</span>}>
          <div className="account-toolbar"><div className="account-tabs" aria-label="Filtrar conexiones">{([{id:"all",text:"Todas"},{id:"active",text:"En reproducción"},{id:"limit",text:"Al límite"}] as const).map(tab=><button key={tab.id} type="button" aria-pressed={accountFilter===tab.id} onClick={()=>setAccountFilter(tab.id)} className={accountFilter===tab.id?"selected":""}>{tab.text}</button>)}</div><div className="relative min-w-[160px] flex-1 max-w-[260px]"><Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"/><input aria-label="Buscar cuentas" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Buscar cuenta o canal" className="tv-search h-9 w-full rounded-lg border pl-9 pr-3 text-sm outline-none"/></div></div>
          {stats?<ConnectionsTable accounts={visibleAccounts}/>:<Empty>{error ? "No se pudieron cargar las conexiones." : "Cargando conexiones…"}</Empty>}
        </Panel>
          <Panel title="Usuarios en línea" icon={<Users/>} action={<span className="text-xs text-slate-500">{stats?.activeUsers??"—"} habilitados · {stats?.suspendedUsers??"—"} suspendidos</span>}>{stats?<Online users={stats.onlineUsersList}/>:<Empty>{error ? "Datos no disponibles." : "Cargando usuarios…"}</Empty>}</Panel>
        </div>
        <section className="tv-panel network-panel network-vertical">
          <header className="section-heading">
            <div><h2>Red de distribución</h2><p>{nodeStatusAvailable?`${onlineNodes} de ${nodes.length} nodos operativos`:"Verificando nodos"}</p></div>
            <Link className="muted-link" href="/configuracion/streaming">Administrar <ArrowUpRight className="h-3.5 w-3.5"/></Link>
          </header>
          <div className="network-summary">
            <span><i className="node-light on"/> <b>{nodeStatusAvailable ? onlineNodes : "—"}</b> online</span>
            <span><i className="node-light off"/> <b>{nodeStatusAvailable ? offlineNodes : "—"}</b> offline</span>
            <span><i className="node-light"/> <b>{nodeStatusAvailable ? nodes.length-onlineNodes-offlineNodes : "—"}</b> sin estado</span>
          </div>
          {nodeStatusAvailable ? <div className="network-groups">
            {["origin","edge","otros"].map(kind=>{
              const group=sortedNodes.filter(n=>kind==="otros"?!["origin","edge"].includes(String(n.tipo).toLowerCase()):String(n.tipo).toLowerCase()===kind);
              if(!group.length)return null;
              return <div key={kind} className="node-group">
                <div className="node-group-title"><span>{kind==="origin"?"Origin":kind==="edge"?"Edge":"Otros nodos"}</span><span>{group.length}</span></div>
                {group.map(n=>{
                  const st=String(n.healthStatus||"unknown").toLowerCase();
                  return <div className="network-node vertical-node" key={n._id}>
                    <span className="vertical-node-icon"><Server className="h-[18px] w-[18px]"/></span>
                    <div className="min-w-0 flex-1"><div className="truncate text-[14px] font-semibold">{n.nombre||n.codigo}</div><div className="text-xs text-slate-500 truncate">{n.host||"—"}:{n.puerto??"—"}</div></div>
                    <span className={`node-status ${st==="online"?"online":st==="offline"?"offline":"unknown"}`}><i className={`node-light ${st==="online"?"on":st==="offline"?"off":""}`}/>{st==="online"?"Online":st==="offline"?"Offline":"Sin estado"}</span>
                  </div>;
                })}
              </div>;
            })}
            {!nodes.length&&<Empty>No hay nodos configurados.</Empty>}
          </div>:<Empty>{nodesError?"Estado no disponible":"Cargando nodos…"}</Empty>}
        </section>
      </div>
    </div>
  );
}
function Panel({ title, icon, action, children }: { title: string; icon: ReactNode; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="tv-panel tv-detail min-w-0">
      <div className="flex items-center justify-between gap-2 tv-panel-header border-b px-4 py-3">
        <h2 className="flex min-w-0 items-center gap-2 text-base font-semibold text-slate-800 dark:text-slate-100">
          <span className="shrink-0 text-[#34798b] [&>svg]:h-4 [&>svg]:w-4">{icon}</span>{title}
        </h2>
        {action}
      </div>
      <div className="tv-detail-body">{children}</div>
    </div>
  );
}

function ConnectionsTable({ accounts }: { accounts: AccountConnection[] }) {
  return (
    <div className="tv-table max-h-[305px] overflow-auto">
      <table className="w-full min-w-[580px] text-[13px]">
        <thead className="tv-table-head sticky top-0 z-10 bg-slate-100 text-xs font-medium text-slate-600 dark:bg-slate-950 dark:text-slate-400">
          <tr>
            <th className="px-2 py-2 text-left">Cuenta</th>
            <th className="px-2 py-2 text-left">Plan</th>
            <th className="px-2 py-2 text-center">Uso</th>
            <th className="px-2 py-2 text-center">Estado</th>
            <th className="px-2 py-2 text-left">Canal / dispositivo</th>
          </tr>
        </thead>

        <tbody className="tv-table-body divide-y divide-slate-200 dark:divide-slate-800/60">
          {accounts.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-2 py-6 text-center text-slate-500">
                No hay cuentas que coincidan.
              </td>
            </tr>
          ) : (
            accounts.map((a, i) => (
              <tr
                key={a._id}
                className={`tv-table-row align-top hover:bg-slate-100 dark:hover:bg-slate-800/30 ${
                  i % 2 ? "bg-slate-50 dark:bg-slate-900/40" : ""
                }`}
              >
                <td className="px-2 py-2">
                  <div className="flex items-center gap-2">
                    <span className="account-initials">{a.nombre.split(" ").slice(0,2).map(n=>n[0]).join("")}</span>
                    <div className="min-w-0"><div className="max-w-[180px] truncate font-medium text-slate-800 dark:text-slate-100">{a.nombre}</div><div className="max-w-[180px] truncate text-[11px] text-slate-600 dark:text-slate-300">{a.email}</div></div>
                  </div>
                </td>

                <td className="px-2 py-2 text-slate-600 dark:text-slate-300">
                  <span className="block max-w-[90px] truncate">
                    {a.plan || "-"}
                  </span>
                </td>

                <td className="px-2 py-2 text-center">
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {a.conexionesActivas}/{a.conexionesPermitidas}
                  </span>
                  <div className="mx-auto mt-1 h-1 w-14 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full ${
                        a.alLimite
                          ? "bg-red-500 dark:bg-red-400"
                          : a.conexionesActivas > 0
                            ? "bg-emerald-500 dark:bg-emerald-400"
                            : "bg-slate-400 dark:bg-slate-600"
                      }`}
                      style={{
                        width: `${Math.min(
                          Math.round(
                            (a.conexionesActivas /
                              Math.max(a.conexionesPermitidas, 1)) *
                              100
                          ),
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </td>

                <td className="px-2 py-2 text-center">
                  {a.conexionesActivas === 0 ? (
                    <Badge tone="slate">Sin conexión</Badge>
                  ) : a.alLimite ? (
                    <Badge tone="red">Al límite</Badge>
                  ) : (
                    <Badge tone="green">En uso</Badge>
                  )}
                </td>

                <td className="px-2 py-2">
                  {a.devices?.length === 0 ? (
                    <span className="text-[11px] text-slate-600 dark:text-slate-400">
                      Última: {formatDate(a.lastSeen)}
                    </span>
                  ) : (
                    <DeviceList devices={a.devices} />
                  )}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function DeviceList({ devices }: { devices: AccountDevice[] }) {
  const groups = new Map<string, { device: AccountDevice; count: number }>();
  for (const device of devices) {
    const key = JSON.stringify([device.channelName, device.ip, device.nodeCode || device.nodeName]);
    const group = groups.get(key);
    if (group) group.count++;
    else groups.set(key, { device, count: 1 });
  }
  const rows = [...groups.entries()];
  function renderRow([key, {device, count}]: typeof rows[number]) {
    return (
      <div key={key} className="plain-device">
        <p className="max-w-[260px] truncate text-[13px] font-medium text-slate-800 dark:text-slate-100">
          {device.channelName || "—"} {count > 1 && <span className="text-xs text-slate-500">×{count}</span>}
        </p>
        <p className="max-w-[260px] truncate text-[11px] text-slate-500 dark:text-slate-400">
          {device.ip || "—"} · {device.nodeCode || device.nodeName || "—"} · {formatTime(device.lastSeenAt)}
        </p>
      </div>
    );
  }
  return <div className="space-y-1">
    {rows.slice(0, 2).map(renderRow)}
    {rows.length > 2 && <details className="text-[11px] text-slate-500 dark:text-slate-400">
      <summary className="cursor-pointer">+{rows.slice(2).reduce((sum, [,group])=>sum+group.count,0)} más</summary>
      <div className="space-y-1">{rows.slice(2).map(renderRow)}</div>
    </details>}
  </div>;
}

function Online({ users }: { users: OnlineUser[] }) {
  if (users.length === 0) {
    return <Empty>No hay usuarios online.</Empty>;
  }

  return (
    <div className="max-h-[170px] overflow-auto">
      {users.map((u) => (
        <div
          key={u._id}
          className="grid grid-cols-[1fr_auto] items-center gap-2 tv-item rounded-md border border-slate-200 bg-slate-50 px-2 py-1.5 dark:border-slate-800/70 dark:bg-slate-950/35"
        >
          <div className="min-w-0">
            <div className="truncate text-xs font-medium text-slate-900 dark:text-white">
              {u.nombre}
            </div>
            <div className="truncate text-[11px] text-slate-600 dark:text-slate-400">
              {u.email} · {u.localidad || "-"}
            </div>
          </div>

          <span className="text-[11px] text-slate-600 dark:text-slate-400">
            {formatTime(u.lastSeen)}
          </span>
        </div>
      ))}
    </div>
  );
}

function Badge({
  children,
  tone,
}: {
  children: ReactNode;
  tone: "green" | "red" | "slate";
}) {
  const cls =
    tone === "green"
      ? "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-200"
      : tone === "red"
        ? "border-red-300 bg-red-50 text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-200"
        : "border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-300";

  return (
    <span
      className={`inline-flex rounded-full border px-2 py-1 text-[10px] font-medium uppercase leading-none ${cls}`}
    >
      {children}
    </span>
  );
}

function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="tv-item rounded-md border border-slate-200 bg-slate-50 px-2 py-3 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:bg-slate-950/35 dark:text-slate-400">
      {children}
    </div>
  );
}

function formatDate(value: string | null | undefined) {
  if (!value) return "-";

  return new Date(value).toLocaleString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatTime(value: string | null | undefined) {
  if (!value) return "-";

  return new Date(value).toLocaleTimeString("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}