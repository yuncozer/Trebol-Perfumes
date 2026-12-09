"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Accord, Gender, Notes, Usage } from "@/data/products";
import type { ProductRow } from "@/lib/productRow";
import { getSupabase } from "@/lib/supabase/browser";
import { ACCORD_FAMILIES, accordColor, accordsFromNotes } from "@/lib/accords";
import { normalizeProductImage, slugify } from "@/lib/normalizeImage";
import { lockScroll } from "@/lib/scrollLock";

const GENDERS: Gender[] = ["Caballero", "Dama", "Unisex"];
const NOTE_FIELDS: { key: keyof Notes; label: string; hint: string }[] = [
  { key: "top", label: "Notas de salida", hint: "Lo primero que se percibe" },
  { key: "heart", label: "Notas de corazón", hint: "El carácter del perfume" },
  { key: "base", label: "Notas de fondo", hint: "Lo que permanece en la piel" },
  { key: "key", label: "Notas destacadas", hint: "Úsalo solo si no hay pirámide" },
];

type Form = {
  name: string;
  brand: string;
  price: string;
  stock: number;
  gender: Gender;
  alsoIn: Gender[];
  usage: Usage | "";
  featured: boolean;
  description: string;
  notes: Record<keyof Notes, string>;
  accords: Accord[];
  image: string;
  sortOrder: string;
};

const toList = (s: string) =>
  s
    .split(/[,\n]/)
    .map((x) => x.trim())
    .filter(Boolean);

function initialForm(p: ProductRow | null, nextOrder: number): Form {
  const n = p?.notes ?? {};
  return {
    name: p?.name ?? "",
    brand: p?.brand ?? "",
    price: p?.price == null ? "" : String(p.price),
    stock: p?.stock ?? 0,
    gender: p?.gender ?? "Dama",
    alsoIn: p?.also_in ?? [],
    usage: p?.usage ?? "",
    featured: p?.featured ?? false,
    description: p?.description ?? "",
    notes: {
      top: (n.top ?? []).join(", "),
      heart: (n.heart ?? []).join(", "),
      base: (n.base ?? []).join(", "),
      key: (n.key ?? []).join(", "),
    },
    accords: p?.accords ?? [],
    image: p?.image ?? "",
    sortOrder: String(p?.sort_order ?? nextOrder),
  };
}

const label = "block text-[10px] uppercase tracking-[0.3em] text-moss";
const input =
  "mt-2 w-full border border-line bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-moss/60 focus:border-gold focus:outline-none";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-line pt-7">
      <h3 className="mb-5 text-[10px] uppercase tracking-[0.4em] text-gold">{title}</h3>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

function Choice<T extends string>({
  options,
  value,
  onChange,
  render,
}: {
  options: T[];
  value: T;
  onChange: (v: T) => void;
  render?: (v: T) => string;
}) {
  return (
    <div className="mt-2 flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onChange(o)}
          aria-pressed={value === o}
          className={`border px-4 py-2.5 text-[11px] uppercase tracking-[0.2em] transition-colors ${
            value === o ? "border-gold bg-gold/10 text-gold" : "border-line text-moss hover:text-foreground"
          }`}
        >
          {render ? render(o) : o}
        </button>
      ))}
    </div>
  );
}

export function ProductEditor({
  product,
  brands,
  nextOrder,
  takenSlugs,
  onClose,
  onSaved,
  onError,
}: {
  product: ProductRow | null;
  brands: string[];
  nextOrder: number;
  takenSlugs: string[];
  onClose: () => void;
  onSaved: (text: string) => void;
  onError: (text: string) => void;
}) {
  const isNew = !product;
  const [form, setForm] = useState<Form>(() => initialForm(product, nextOrder));
  const [busy, setBusy] = useState<"" | "saving" | "uploading" | "deleting">("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [missing, setMissing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    const unlock = lockScroll();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !busy && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      unlock();
      window.removeEventListener("keydown", onKey);
    };
  }, [busy, onClose]);

  const notesObj = (): Notes => {
    const n: Notes = {};
    for (const { key } of NOTE_FIELDS) {
      const list = toList(form.notes[key]);
      if (list.length) n[key] = list;
    }
    return n;
  };

  const upload = async (file: File) => {
    setBusy("uploading");
    try {
      const blob = await normalizeProductImage(file);
      const base = slugify(`${form.brand} ${form.name}`) || "perfume";
      const path = `${base}-${Date.now()}.jpg`;
      const sb = getSupabase();
      const { error } = await sb.storage.from("products").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error;
      set("image", sb.storage.from("products").getPublicUrl(path).data.publicUrl);
    } catch {
      onError("No se pudo subir la foto. Prueba con otra imagen (JPG, PNG o WEBP de menos de 5 MB).");
    } finally {
      setBusy("");
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const save = async () => {
    if (!form.name.trim() || !form.brand.trim()) {
      setMissing(true);
      onError("Completa la casa y el nombre del perfume.");
      return;
    }
    const price = form.price.trim() === "" ? null : Number(form.price.replace(",", "."));
    if (price != null && (!Number.isFinite(price) || price < 0)) {
      onError("El precio no es válido.");
      return;
    }
    const notes = notesObj();
    const accords = form.accords.length ? form.accords : accordsFromNotes(notes);

    let slug = product?.slug ?? slugify(`${form.brand} ${form.name}`);
    if (isNew) {
      const base = slug || "perfume";
      let i = 2;
      while (takenSlugs.includes(slug)) slug = `${base}-${i++}`;
    }

    const row = {
      slug,
      name: form.name.trim(),
      brand: form.brand.trim(),
      price,
      stock: Math.max(0, Math.round(form.stock)),
      gender: form.gender,
      also_in: form.alsoIn.filter((g) => g !== form.gender),
      usage: form.usage || null,
      featured: form.featured,
      description: form.description.trim(),
      notes,
      accords,
      image: form.image || null,
      sort_order: Number.parseInt(form.sortOrder, 10) || nextOrder,
    };

    setBusy("saving");
    const sb = getSupabase();
    const { error } = isNew
      ? await sb.from("products").insert(row)
      : await sb.from("products").update(row).eq("id", product.id);
    setBusy("");
    if (error) {
      onError("No se pudo guardar el perfume. Inténtalo de nuevo.");
      return;
    }
    onSaved(isNew ? `${row.brand} ${row.name} agregado al catálogo.` : `${row.brand} ${row.name} guardado.`);
  };

  const remove = async () => {
    if (!product) return;
    setBusy("deleting");
    const { error } = await getSupabase().from("products").delete().eq("id", product.id);
    setBusy("");
    if (error) {
      onError("No se pudo eliminar el perfume.");
      return;
    }
    onSaved(`${product.brand} ${product.name} eliminado del catálogo.`);
  };

  const otherGenders = GENDERS.filter((g) => g !== form.gender);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={isNew ? "Nuevo perfume" : `Editar ${product.name}`}>
      <button type="button" aria-label="Cerrar" onClick={() => !busy && onClose()} className="fade-bg absolute inset-0 bg-black/70 backdrop-blur-sm" />
      <div className="drawer-in relative flex h-full w-full max-w-2xl flex-col border-l border-line bg-[#0b0b0b]">
        <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-8">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.35em] text-gold">{isNew ? "Nuevo perfume" : "Editar perfume"}</p>
            <p className="mt-1 truncate font-display text-xl text-foreground">
              {form.name || (isNew ? "Sin nombre" : product.name)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => !busy && onClose()}
            className="flex h-10 w-10 items-center justify-center text-moss transition-colors hover:text-gold"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 space-y-8 overflow-y-auto px-5 py-7 sm:px-8">
          {/* Foto + datos clave */}
          <div className="grid gap-6 sm:grid-cols-[180px_1fr]">
            <div>
              <div className="relative aspect-square overflow-hidden border border-line bg-[#f3efe7]">
                {form.image ? (
                  <Image src={form.image} alt="" fill sizes="180px" className="object-contain p-3 mix-blend-multiply" />
                ) : (
                  <span className="absolute inset-0 flex items-center justify-center px-4 text-center text-[9px] uppercase tracking-[0.25em] text-[#8a7d68]">
                    Sin foto
                  </span>
                )}
                {busy === "uploading" && (
                  <span className="absolute inset-0 flex items-center justify-center bg-[#f3efe7]/80 text-[10px] uppercase tracking-[0.25em] text-[#2b2418]">
                    Subiendo…
                  </span>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])}
              />
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={!!busy}
                  className="flex-1 border border-line px-3 py-2.5 text-[10px] uppercase tracking-[0.2em] text-foreground transition-colors hover:border-gold hover:text-gold disabled:opacity-50"
                >
                  {form.image ? "Cambiar foto" : "Subir foto"}
                </button>
                {form.image && (
                  <button
                    type="button"
                    onClick={() => set("image", "")}
                    className="border border-line px-3 py-2.5 text-[10px] uppercase tracking-[0.2em] text-moss hover:text-foreground"
                  >
                    Quitar
                  </button>
                )}
              </div>
              <p className="mt-2 text-[11px] leading-5 text-moss">Se recorta y centra sola sobre fondo blanco.</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className={label} htmlFor="brand">Casa</label>
                <input
                  id="brand"
                  list="brands"
                  value={form.brand}
                  onChange={(e) => set("brand", e.target.value)}
                  className={`${input} ${missing && !form.brand.trim() ? "border-red-400/60" : ""}`}
                  placeholder="Ej. Lattafa"
                />
                <datalist id="brands">
                  {brands.map((b) => <option key={b} value={b} />)}
                </datalist>
              </div>
              <div>
                <label className={label} htmlFor="name">Nombre</label>
                <input
                  id="name"
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  className={`${input} ${missing && !form.name.trim() ? "border-red-400/60" : ""}`}
                  placeholder="Ej. Khamrah Qahwa"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="price">Precio (USD)</label>
                  <input
                    id="price"
                    inputMode="decimal"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    className={input}
                    placeholder="Sin definir"
                  />
                </div>
                <div>
                  <span className={label}>Unidades</span>
                  <div className="mt-2 flex items-center border border-line">
                    <button
                      type="button"
                      onClick={() => set("stock", Math.max(0, form.stock - 1))}
                      className="h-[46px] w-11 text-lg text-foreground hover:text-gold"
                      aria-label="Restar unidad"
                    >
                      −
                    </button>
                    <input
                      inputMode="numeric"
                      value={form.stock}
                      onChange={(e) => set("stock", Math.max(0, Number.parseInt(e.target.value.replace(/\D/g, "") || "0", 10)))}
                      aria-label="Unidades disponibles"
                      className="w-full bg-transparent text-center text-sm tabular-nums text-foreground focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => set("stock", form.stock + 1)}
                      className="h-[46px] w-11 text-lg text-foreground hover:text-gold"
                      aria-label="Sumar unidad"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xs leading-5 text-moss">
                {form.stock <= 0
                  ? "Con 0 unidades se muestra como Agotado y no se puede añadir al carrito."
                  : `Los clientes podrán pedir hasta ${form.stock} ${form.stock === 1 ? "unidad" : "unidades"}.`}
              </p>
            </div>
          </div>

          <Section title="Clasificación">
            <div>
              <span className={label}>Categoría</span>
              <Choice
                options={GENDERS}
                value={form.gender}
                onChange={(g) => setForm((f) => ({ ...f, gender: g, alsoIn: f.alsoIn.filter((x) => x !== g) }))}
              />
            </div>
            <div>
              <span className={label}>También aparece en</span>
              <div className="mt-2 flex flex-wrap gap-4">
                {otherGenders.map((g) => (
                  <label key={g} className="flex cursor-pointer items-center gap-2.5 text-sm text-foreground/90">
                    <input
                      type="checkbox"
                      checked={form.alsoIn.includes(g)}
                      onChange={(e) =>
                        set("alsoIn", e.target.checked ? [...form.alsoIn, g] : form.alsoIn.filter((x) => x !== g))
                      }
                      className="h-4 w-4 accent-[#c2a46d]"
                    />
                    {g}
                  </label>
                ))}
              </div>
            </div>
            <div>
              <span className={label}>Momento ideal</span>
              <Choice
                options={["", "Día", "Noche"] as (Usage | "")[]}
                value={form.usage}
                onChange={(u) => set("usage", u)}
                render={(u) => u || "Sin definir"}
              />
            </div>
            <label className="flex cursor-pointer items-center gap-3 text-sm text-foreground/90">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => set("featured", e.target.checked)}
                className="h-4 w-4 accent-[#c2a46d]"
              />
              Mostrar en “Selección destacada” de la página de inicio
            </label>
            <div className="max-w-[200px]">
              <label className={label} htmlFor="order">Orden en el catálogo</label>
              <input
                id="order"
                inputMode="numeric"
                value={form.sortOrder}
                onChange={(e) => set("sortOrder", e.target.value.replace(/[^\d]/g, ""))}
                className={input}
              />
              <p className="mt-2 text-[11px] leading-5 text-moss">Menor número = aparece antes.</p>
            </div>
          </Section>

          <Section title="Descripción">
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              rows={5}
              className={`${input} mt-0 leading-7`}
              placeholder="Cómo se siente el perfume, para quién es y en qué ocasiones brilla."
            />
          </Section>

          <Section title="Notas olfativas">
            <p className="-mt-2 text-xs leading-5 text-moss">Separa las notas con comas. Ej.: Vainilla, Ámbar, Almizcle</p>
            {NOTE_FIELDS.map(({ key, label: l, hint }) => (
              <div key={key}>
                <label className={label} htmlFor={`n-${key}`}>
                  {l} <span className="normal-case tracking-normal text-moss/70">· {hint}</span>
                </label>
                <input
                  id={`n-${key}`}
                  value={form.notes[key]}
                  onChange={(e) => set("notes", { ...form.notes, [key]: e.target.value })}
                  className={input}
                />
              </div>
            ))}
          </Section>

          <Section title="Acordes principales">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  const a = accordsFromNotes(notesObj());
                  if (!a.length) onError("Agrega notas olfativas para calcular los acordes.");
                  else set("accords", a);
                }}
                className="border border-gold/60 px-4 py-2.5 text-[10px] uppercase tracking-[0.25em] text-gold transition-colors hover:bg-gold/10"
              >
                Calcular desde las notas
              </button>
              <p className="text-xs text-moss">Si lo dejas vacío, se calculan solos al guardar.</p>
            </div>
            {form.accords.length > 0 && (
              <ul className="space-y-3">
                {form.accords.map((a, i) => (
                  <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-3 sm:grid-cols-[150px_1fr_auto]">
                    <select
                      value={a.name}
                      onChange={(e) =>
                        set(
                          "accords",
                          form.accords.map((x, j) => (j === i ? { ...x, name: e.target.value, color: accordColor(e.target.value) } : x)),
                        )
                      }
                      className="border border-line bg-[#0b0b0b] px-3 py-2.5 text-sm text-foreground focus:border-gold focus:outline-none"
                    >
                      {ACCORD_FAMILIES.map((f) => (
                        <option key={f.name} value={f.name}>{f.name}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => set("accords", form.accords.filter((_, j) => j !== i))}
                      className="h-10 w-10 text-moss hover:text-red-300 sm:order-last"
                      aria-label={`Quitar acorde ${a.name}`}
                    >
                      ✕
                    </button>
                    <div className="col-span-2 flex items-center gap-3 sm:col-span-1">
                      <div className="h-8 flex-1 bg-white/[0.04]">
                        <div className="h-full" style={{ width: `${a.strength}%`, backgroundColor: a.color }} />
                      </div>
                      <input
                        type="range"
                        min={30}
                        max={100}
                        value={a.strength}
                        onChange={(e) =>
                          set("accords", form.accords.map((x, j) => (j === i ? { ...x, strength: Number(e.target.value) } : x)))
                        }
                        aria-label={`Intensidad de ${a.name}`}
                        className="w-24 accent-[#c2a46d]"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
            {form.accords.length < 8 && (
              <button
                type="button"
                onClick={() => {
                  const used = new Set(form.accords.map((a) => a.name));
                  const f = ACCORD_FAMILIES.find((x) => !used.has(x.name)) ?? ACCORD_FAMILIES[0];
                  set("accords", [...form.accords, { name: f.name, strength: 60, color: f.color }]);
                }}
                className="text-[10px] uppercase tracking-[0.25em] text-moss transition-colors hover:text-gold"
              >
                + Añadir acorde
              </button>
            )}
          </Section>

          {!isNew && (
            <section className="border-t border-line pt-7">
              <h3 className="mb-3 text-[10px] uppercase tracking-[0.4em] text-red-300/80">Eliminar</h3>
              {confirmDelete ? (
                <div className="flex flex-wrap items-center gap-3">
                  <p className="text-sm text-foreground/80">Se quitará del catálogo de forma permanente.</p>
                  <button
                    type="button"
                    onClick={remove}
                    disabled={!!busy}
                    className="bg-red-500/90 px-5 py-2.5 text-[10px] uppercase tracking-[0.25em] text-white hover:bg-red-500 disabled:opacity-60"
                  >
                    {busy === "deleting" ? "Eliminando…" : "Sí, eliminar"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-3 py-2.5 text-[10px] uppercase tracking-[0.25em] text-moss hover:text-foreground"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="border border-red-400/30 px-5 py-2.5 text-[10px] uppercase tracking-[0.25em] text-red-300 transition-colors hover:border-red-400/70"
                >
                  Eliminar perfume
                </button>
              )}
              <p className="mt-3 text-xs leading-5 text-moss">
                Si solo no hay existencias, mejor deja las unidades en 0: se mostrará como Agotado.
              </p>
            </section>
          )}
        </div>

        <div className="flex gap-3 border-t border-line bg-[#0b0b0b] px-5 py-4 sm:px-8">
          <button
            type="button"
            onClick={() => !busy && onClose()}
            className="border border-line px-6 py-3.5 text-[11px] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-gold hover:text-gold"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={save}
            disabled={!!busy}
            className="flex-1 bg-gold px-6 py-3.5 text-[11px] font-medium uppercase tracking-[0.3em] text-black transition-colors hover:bg-[#d4b882] disabled:opacity-60"
          >
            {busy === "saving" ? "Guardando…" : isNew ? "Agregar al catálogo" : "Guardar cambios"}
          </button>
        </div>
      </div>
    </div>
  );
}
