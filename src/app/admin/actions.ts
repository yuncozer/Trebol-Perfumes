"use server";

import { updateTag } from "next/cache";
import { CATALOG_TAG } from "@/lib/catalog";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/** Refresca la tienda tras un cambio en el panel. Solo lo acepta de un administrador. */
export async function refreshCatalog(accessToken: string): Promise<{ ok: boolean }> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: "{}",
    cache: "no-store",
  });
  if (!res.ok || (await res.json()) !== true) return { ok: false };
  updateTag(CATALOG_TAG);
  return { ok: true };
}
