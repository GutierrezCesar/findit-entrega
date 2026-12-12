import { createClient } from '@supabase/supabase-js';

let cliente;

export function clienteConfigurado(env = import.meta.env) {
  const url = env.VITE_SUPABASE_URL?.trim();
  const clave = env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url && !clave) return null;
  if (!url || !clave) throw Error('Falta completar la configuración pública de Supabase.');
  cliente ??= createClient(url, clave);
  return cliente;
}
