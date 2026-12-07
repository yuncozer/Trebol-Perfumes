// Datos públicos del proyecto de Supabase (la clave publicable es segura en el navegador;
// la seguridad la dan las políticas RLS de la base de datos).
export const SUPABASE_URL =
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://jojwujqnrlpruzjtrpad.supabase.co";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "sb_publishable_Hloj0bSxQIeSGJS2p-TDfQ_dAVB5ILx";
