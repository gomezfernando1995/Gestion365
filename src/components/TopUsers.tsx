import { useMemo } from "react";
import { useUsers, type UserWithIncidents } from "../hooks/useUsers";

export const MANAGER_ROLE_IDS = [7, 14]; // Gerencial Empresa (7), Gerencial Local (14)
export const TOP_LIMIT = 10;

export interface TopUserEntry {
  id_usuario_asignado: number;
  nombre_usuario: string;
  total_incidentes: number;
  rolNombre?: string;
}

function TrophyIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}

function CheckCircleIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}

function UserBadgeIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

const RANK_STYLES: Record<
  number,
  { posClass: string; rowClass: string; barClass: string }
> = {
  0: {
    posClass: "bg-amber-100 text-amber-800 border-amber-300",
    rowClass: "bg-amber-50/35",
    barClass: "bg-amber-500",
  },
  1: {
    posClass: "bg-slate-200 text-slate-700 border-slate-300",
    rowClass: "bg-slate-50/60",
    barClass: "bg-slate-500",
  },
  2: {
    posClass: "bg-orange-100 text-orange-800 border-orange-300",
    rowClass: "bg-orange-50/30",
    barClass: "bg-orange-500",
  },
};

export function TopUsers() {
  const { users, loadingUsers } = useUsers();

  const topUsers = useMemo<TopUserEntry[]>(() => {
    const eligibleUsers = (users || []).filter((u: any) => {
      const roleId = Number(u?.idrol ?? u?.roles?.id_rol);
      return !MANAGER_ROLE_IDS.includes(roleId);
    });

    return eligibleUsers
      .map((u: UserWithIncidents) => {
        const uid = Number(u.idusuario);
        const fullName = `${u.nombre ?? ""} ${u.apellido ?? ""}`.trim();

        return {
          id_usuario_asignado: uid,
          nombre_usuario:
            fullName || u.usuario || u.correo || `Usuario #${uid}`,
          total_incidentes: Number(u.total_incidentes ?? 0),
          rolNombre: (u as any)?.roles?.nombre ?? undefined,
        };
      })
      .sort((a, b) => {
        if (b.total_incidentes !== a.total_incidentes) {
          return b.total_incidentes - a.total_incidentes;
        }
        return a.nombre_usuario.localeCompare(b.nombre_usuario, "es");
      })
      .slice(0, TOP_LIMIT);
  }, [users]);

  const maxResolved = useMemo(() => {
    if (topUsers.length === 0) return 1;
    return Math.max(...topUsers.map((u) => u.total_incidentes), 1);
  }, [topUsers]);

  if (loadingUsers) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2">
          <div className="h-4 w-4 animate-pulse rounded bg-slate-200" />
          <div className="h-4 w-36 animate-pulse rounded bg-slate-200" />
        </div>
        <div className="space-y-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <div
              key={n}
              className="flex h-8 items-center justify-between rounded-lg bg-slate-50 px-2.5"
            >
              <div className="h-3 w-40 animate-pulse rounded bg-slate-200" />
              <div className="h-4 w-10 animate-pulse rounded bg-slate-200" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 text-slate-800 shadow-sm">
      {/* Cabecera */}
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 ring-1 ring-inset ring-indigo-200/70">
            <TrophyIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold leading-tight text-slate-900">
              Top 10 Resoluciones
            </h3>
            <p className="text-[11px] text-slate-500">
              Incidentes resueltos por usuario
            </p>
          </div>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
          <UserBadgeIcon className="h-3 w-3 text-slate-400" />
          {topUsers.length}
        </span>
      </div>

      {/* Lista compacta */}
      {topUsers.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/60 py-6 text-center text-xs text-slate-400">
          No hay usuarios con datos para mostrar.
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {topUsers.map((entry, idx) => {
            const rankStyle = RANK_STYLES[idx];
            const widthPct = Math.max(
              entry.total_incidentes > 0
                ? Math.round((entry.total_incidentes / maxResolved) * 100)
                : 0,
              entry.total_incidentes > 0 ? 10 : 0
            );

            return (
              <li
                key={entry.id_usuario_asignado}
                className={`px-2 py-1.5 transition-colors hover:bg-slate-50 ${
                  rankStyle?.rowClass ?? ""
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border text-[11px] font-semibold ${
                        rankStyle?.posClass ??
                        "border-slate-200 bg-white text-slate-500"
                      }`}
                    >
                      {idx + 1}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-medium text-slate-800">
                        {entry.nombre_usuario}
                      </p>
                      {entry.rolNombre && (
                        <p className="truncate text-[10px] leading-tight text-slate-400">
                          {entry.rolNombre}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                      entry.total_incidentes > 0
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-600/15"
                        : "bg-slate-100 text-slate-400"
                    }`}
                  >
                    <CheckCircleIcon
                      className={`h-3 w-3 ${
                        entry.total_incidentes > 0
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }`}
                    />
                    {entry.total_incidentes}
                  </span>
                </div>

                {/* Barra sutil de proporción */}
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      rankStyle?.barClass ?? "bg-indigo-500/80"
                    }`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}