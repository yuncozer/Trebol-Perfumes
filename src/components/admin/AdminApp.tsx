"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getSupabase } from "@/lib/supabase/browser";
import type { ProductRow } from "@/lib/productRow";
import type { Gender } from "@/data/products";
import { refreshCatalog } from "@/app/admin/actions";
import { ProductEditor } from "./ProductEditor";

/* ------------------------------------------------------------------ */
/* Piezas comunes                                                      */
/* ------------------------------------------------------------------ */

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/logo-mark.png" alt="" width={221} height={260} className="h-8 w-auto" priority />
      <div className="leading-none">
        <p className="font-display text-lg text-[#b98d43]">Trébol</p>
        <p className="mt-1 text-[8px] uppercase tracking-[0.4em] text-moss">Panel</p>
      </div>
    </div>
  );
}

function Splash() {
  return (
    <div className="flex min-h-screen items-center justify-center">
      <span className="h-6 w-6 animate-spin rounded-full border border-gold/30 border-t-gold" aria-label="Cargando" />
    </div>
  );
}

export type Toast = { kind: "ok" | "error"; text: string } | null;

function ToastView({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, toast.kind === "ok" ? 3500 : 7000);
    return () => clearTimeout(t);
  }, [toast, onClose]);
  if (!toast) return null;
  return (
    <div
      role="status"
      className={`fixed bottom-5 left-1/2 z-[80] w-[calc(100%-2.5rem)] max-w-md -translate-x-1/2 border px-5 py-4 text-sm shadow-2xl backdrop-blur ${
        toast.kind === "ok" ? "border-gold/40 bg-[#14120d]/95 text-foreground" : "border-red-400/40 bg-[#1a0d0d]/95 text-red-100"
      }`}
    >
      {toast.text}
    </div>
  );
}

/** Guarda en la tienda: refresca la caché del catálogo con la sesión actual. */
async function publish() {
  const { data } = await getSupabase().auth.getSession();
  if (!data.session) return false;
  return (await refreshCatalog(data.session.access_token)).ok;
}

/* ------------------------------------------------------------------ */
/* Acceso                                                              */
/* ------------------------------------------------------------------ */

function Login() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setState("sending");
    const { error } = await getSupabase().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: true },
    });
    if (error) {
      setState("idle");
      setError(
        /rate|limit|seconds/i.test(error.message)
          ? "Se enviaron demasiados correos seguidos. Espera unos minutos y vuelve a intentarlo."
          : "No pudimos enviar el enlace. Revisa el correo e inténtalo de nuevo.",
      );
      return;
    }
    setState("sent");
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-5">
      <div className="w-full max-w-sm">
        <div className="flex justify-center">
          <Brand />
        </div>
        <div className="mt-10 border border-line bg-white/[0.02] p-7 sm:p-8">
          {state === "sent" ? (
            <div className="text-center">
              <p className="text-[10px] uppercase tracking-[0.35em] text-gold">Revisa tu correo</p>
              <p className="mt-4 text-sm leading-7 text-foreground/80">
                Enviamos un enlace de acceso a <span className="text-foreground">{email}</span>. Ábrelo
                <span className="text-foreground"> en este mismo navegador</span> para entrar al panel.
              </p>
              <button
                type="button"
                onClick={() => setState("idle")}
                className="mt-6 text-[10px] uppercase tracking-[0.3em] text-moss transition-colors hover:text-gold"
              >
                Usar otro correo
              </button>
            </div>
          ) : (
            <form onSubmit={send}>
              <h1 className="font-display text-2xl text-foreground">Acceso al panel</h1>
              <p className="mt-2 text-sm leading-6 text-moss">Te enviaremos un enlace seguro, sin contraseña.</p>
              <label className="mt-7 block text-[10px] uppercase tracking-[0.3em] text-moss" htmlFor="email">
                Correo
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm text-foreground focus:border-gold focus:outline-none"
                placeholder="tu@trebolperfumes.com"
              />
              {error && <p className="mt-3 text-xs leading-5 text-red-300">{error}</p>}
              <button
                type="submit"
                disabled={state === "sending"}
                className="mt-6 w-full bg-gold px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882] disabled:opacity-60"
              >
                {state === "sending" ? "Enviando…" : "Enviar enlace"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

function NoAccess({ email }: { email?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center px-5 text-center">
      <div className="max-w-sm">
        <div className="flex justify-center">
          <Brand />
        </div>
        <p className="mt-10 text-sm leading-7 text-foreground/80">
          La cuenta <span className="text-foreground">{email}</span> no tiene acceso al panel.
        </p>
        <button
          type="button"
          onClick={() => getSupabase().auth.signOut()}
          className="mt-6 border border-line px-6 py-3 text-[10px] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-gold hover:text-gold"
        >
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}

export function AdminApp() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  const [adminCheck, setAdminCheck] = useState<{ uid: string; ok: boolean } | null>(null);
  const userId = session?.user.id;
  const isAdmin = userId && adminCheck?.uid === userId ? adminCheck.ok : null;

  useEffect(() => {
    const sb = getSupabase();
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) return;
    // Limpia el ?code= del enlace de acceso.
    if (window.location.search) window.history.replaceState(null, "", "/admin");
    getSupabase()
      .rpc("is_admin")
      .then(({ data }) => setAdminCheck({ uid: userId, ok: data === true }));
  }, [userId]);

  if (session === undefined) return <Splash />;
  if (!session) return <Login />;
  if (isAdmin === null) return <Splash />;
  if (!isAdmin) return <NoAccess email={session.user.email} />;
  return <Dashboard email={session.user.email ?? ""} />;
}

/* ------------------------------------------------------------------ */
/* Inventario                                                          */
/* ------------------------------------------------------------------ */

type Filter = "Todos" | Gender | "Agotados";
const FILTERS: Filter[] = ["Todos", "Caballero", "Dama", "Unisex", "Agotados"];
type Draft = { price: string; stock: number };

function Dashboard({ email }: { email: string }) {
  const [rows, setRows] = useState<ProductRow[] | null>(null);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [saving, setSaving] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("Todos");
  const [editing, setEditing] = useState<ProductRow | "new" | null>(null);
  const [toast, setToast] = useState<Toast>(null);
  const closeToast = useCallback(() => setToast(null), []);

  const load = useCallback(async () => {
    const { data, error } = await getSupabase()
      .from("products")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (error) {
      setToast({ kind: "error", text: "No se pudo cargar el inventario. Recarga la página." });
      return;
    }
    setRows(data as ProductRow[]);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const done = useCallback(
    async (text: string) => {
      const ok = await publish();
      await load();
      setToast(
        ok
          ? { kind: "ok", text: `${text} La tienda ya muestra el cambio.` }
          : {
              kind: "error",
              text: `${text.replace(/\.$/, "")}, pero la tienda no se pudo refrescar al momento; se actualizará sola en 1 o 2 minutos.`,
            },
      );
    },
    [load],
  );

  const draftOf = (r: ProductRow): Draft => drafts[r.id] ?? { price: r.price == null ? "" : String(r.price), stock: r.stock };
  const isDirty = (r: ProductRow) => {
    const d = drafts[r.id];
    if (!d) return false;
    const price = d.price.trim() === "" ? null : Number(d.price);
    return d.stock !== r.stock || price !== (r.price == null ? null : Number(r.price));
  };
  const setDraft = (r: ProductRow, patch: Partial<Draft>) =>
    setDrafts((ds) => ({ ...ds, [r.id]: { ...draftOf(r), ...patch } }));

  const saveRow = async (r: ProductRow) => {
    const d = draftOf(r);
    const price = d.price.trim() === "" ? null : Number(d.price);
    if (price != null && (!Number.isFinite(price) || price < 0)) {
      setToast({ kind: "error", text: "El precio no es válido." });
      return;
    }
    setSaving(r.id);
    const { error } = await getSupabase().from("products").update({ price, stock: Math.max(0, d.stock) }).eq("id", r.id);
    setSaving(null);
    if (error) {
      setToast({ kind: "error", text: "No se pudo guardar. Inténtalo de nuevo." });
      return;
    }
    setDrafts((ds) => {
      const { [r.id]: _omit, ...rest } = ds;
      void _omit;
      return rest;
    });
    await done(`${r.brand} ${r.name} guardado.`);
  };

  const visible = useMemo(() => {
    if (!rows) return [];
    const q = query
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .trim();
    return rows.filter((r) => {
      if (filter === "Agotados" && r.stock > 0) return false;
      if (filter !== "Todos" && filter !== "Agotados" && r.gender !== filter && !r.also_in?.includes(filter)) return false;
      if (!q) return true;
      return `${r.brand} ${r.name}`
        .normalize("NFD")
        .replace(/[̀-ͯ]/g, "")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, filter]);

  const stats = useMemo(() => {
    const list = rows ?? [];
    return {
      refs: list.length,
      units: list.reduce((n, r) => n + r.stock, 0),
      soldOut: list.filter((r) => r.stock <= 0).length,
    };
  }, [rows]);

  const brands = useMemo(() => [...new Set((rows ?? []).map((r) => r.brand))].sort(), [rows]);
  const nextOrder = useMemo(() => Math.max(0, ...(rows ?? []).map((r) => r.sort_order)) + 10, [rows]);

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-40 border-b border-line bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Brand />
          <div className="flex items-center gap-4 sm:gap-6">
            <Link
              href="/catalogo"
              target="_blank"
              className="hidden text-[10px] uppercase tracking-[0.3em] text-moss transition-colors hover:text-gold sm:block"
            >
              Ver tienda ↗
            </Link>
            <span className="hidden max-w-[220px] truncate text-xs text-moss md:block">{email}</span>
            <button
              type="button"
              onClick={() => getSupabase().auth.signOut()}
              className="border border-line px-4 py-2 text-[10px] uppercase tracking-[0.25em] text-foreground transition-colors hover:border-gold hover:text-gold"
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-5 pb-24 pt-8 sm:px-8 sm:pt-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.4em] text-gold">Inventario</p>
            <h1 className="mt-3 font-display text-3xl text-foreground sm:text-4xl">Catálogo y existencias</h1>
          </div>
          <button
            type="button"
            onClick={() => setEditing("new")}
            className="bg-gold px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882]"
          >
            + Nuevo perfume
          </button>
        </div>

        <dl className="mt-8 grid grid-cols-3 border border-line">
          {[
            ["Referencias", stats.refs],
            ["Unidades", stats.units],
            ["Agotados", stats.soldOut],
          ].map(([label, value], i) => (
            <div key={label} className={`px-4 py-5 sm:px-6 ${i ? "border-l border-line" : ""}`}>
              <dt className="text-[9px] uppercase tracking-[0.3em] text-moss sm:text-[10px]">{label}</dt>
              <dd className="mt-2 font-display text-2xl text-foreground sm:text-3xl">{rows ? value : "—"}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="-mx-5 flex gap-1 overflow-x-auto px-5 sm:mx-0 sm:px-0">
            {FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`whitespace-nowrap border px-4 py-2 text-[10px] uppercase tracking-[0.25em] transition-colors ${
                  filter === f ? "border-gold text-gold" : "border-transparent text-moss hover:text-foreground"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
          <div className="relative lg:w-80">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por nombre o casa"
              aria-label="Buscar"
              className="w-full border border-line bg-white/[0.02] px-4 py-3 pr-10 text-sm text-foreground placeholder:text-moss/70 focus:border-gold focus:outline-none [&::-webkit-search-cancel-button]:appearance-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Borrar búsqueda"
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-moss hover:text-gold"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        <ul className="mt-6 divide-y divide-line border-y border-line">
          {!rows &&
            Array.from({ length: 6 }).map((_, i) => (
              <li key={i} className="flex items-center gap-4 py-4">
                <span className="skeleton h-16 w-16 shrink-0" />
                <span className="skeleton h-4 w-48" />
              </li>
            ))}
          {rows && visible.length === 0 && (
            <li className="py-16 text-center text-sm text-moss">No hay perfumes que coincidan.</li>
          )}
          {visible.map((r) => {
            const d = draftOf(r);
            const dirty = isDirty(r);
            const soldOut = d.stock <= 0;
            return (
              <li key={r.id} className="grid grid-cols-[64px_1fr] gap-x-4 gap-y-4 py-4 md:grid-cols-[64px_1fr_auto_auto_auto] md:items-center md:gap-x-6">
                <div className="relative h-16 w-16 overflow-hidden bg-[#f3efe7]">
                  {r.image ? (
                    <Image src={r.image} alt="" fill sizes="64px" className={`object-contain p-1 mix-blend-multiply ${soldOut ? "opacity-60" : ""}`} />
                  ) : (
                    <span className="absolute inset-0 flex items-center justify-center text-[8px] uppercase tracking-[0.2em] text-[#8a7d68]">
                      Sin foto
                    </span>
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] uppercase tracking-[0.3em] text-moss">{r.brand}</p>
                  <button
                    type="button"
                    onClick={() => setEditing(r)}
                    className="mt-1 block truncate text-left font-display text-lg text-foreground transition-colors hover:text-gold"
                  >
                    {r.name}
                  </button>
                  <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.2em] text-moss">
                    <span>{r.gender}{r.also_in?.length ? ` · también ${r.also_in.join(", ")}` : ""}</span>
                    {r.featured && <span className="text-gold">★ Destacado</span>}
                  </p>
                </div>

                <div className="col-span-2 flex flex-wrap items-center gap-3 md:col-span-1">
                  <label className="flex items-center border border-line focus-within:border-gold">
                    <span className="pl-3 text-sm text-moss">$</span>
                    <input
                      inputMode="decimal"
                      value={d.price}
                      onChange={(e) => setDraft(r, { price: e.target.value.replace(",", ".") })}
                      placeholder="—"
                      aria-label={`Precio de ${r.name}`}
                      className="w-16 bg-transparent px-2 py-2.5 text-sm text-foreground focus:outline-none"
                    />
                  </label>
                  <div className="flex items-center border border-line" aria-label={`Unidades de ${r.name}`}>
                    <button
                      type="button"
                      onClick={() => setDraft(r, { stock: Math.max(0, d.stock - 1) })}
                      disabled={d.stock <= 0}
                      className="h-10 w-10 text-lg text-foreground transition-colors hover:text-gold disabled:opacity-30"
                      aria-label="Restar unidad"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm tabular-nums text-foreground">{d.stock}</span>
                    <button
                      type="button"
                      onClick={() => setDraft(r, { stock: d.stock + 1 })}
                      className="h-10 w-10 text-lg text-foreground transition-colors hover:text-gold"
                      aria-label="Sumar unidad"
                    >
                      +
                    </button>
                  </div>
                </div>

                <span
                  className={`col-span-2 inline-flex w-fit items-center gap-2 px-3 py-1.5 text-[9px] uppercase tracking-[0.25em] md:col-span-1 ${
                    soldOut ? "border border-line text-moss" : "bg-[#18160f] text-gold"
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${soldOut ? "bg-moss" : "bg-gold"}`} />
                  {soldOut ? "Agotado" : d.stock === 1 ? "1 disponible" : `${d.stock} disponibles`}
                </span>

                <div className="col-span-2 flex gap-2 md:col-span-1 md:justify-end">
                  {dirty ? (
                    <>
                      <button
                        type="button"
                        onClick={() => saveRow(r)}
                        disabled={saving === r.id}
                        className="flex-1 bg-gold px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.25em] text-black hover:bg-[#d4b882] disabled:opacity-60 md:flex-none"
                      >
                        {saving === r.id ? "Guardando…" : "Guardar"}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDrafts((ds) => {
                            const { [r.id]: _omit, ...rest } = ds;
                            void _omit;
                            return rest;
                          })
                        }
                        className="border border-line px-4 py-2.5 text-[10px] uppercase tracking-[0.25em] text-moss hover:text-foreground"
                      >
                        Deshacer
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setEditing(r)}
                      className="flex-1 border border-line px-5 py-2.5 text-[10px] uppercase tracking-[0.25em] text-foreground transition-colors hover:border-gold hover:text-gold md:flex-none"
                    >
                      Editar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </main>

      {editing && (
        <ProductEditor
          product={editing === "new" ? null : editing}
          brands={brands}
          nextOrder={nextOrder}
          takenSlugs={(rows ?? []).filter((r) => editing === "new" || r.id !== editing.id).map((r) => r.slug)}
          onClose={() => setEditing(null)}
          onSaved={async (text) => {
            setEditing(null);
            await done(text);
          }}
          onError={(text) => setToast({ kind: "error", text })}
        />
      )}

      <ToastView toast={toast} onClose={closeToast} />
    </div>
  );
}
