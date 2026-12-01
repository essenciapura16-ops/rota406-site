// Endereço e chave PÚBLICA do Supabase (publishable). Ela foi feita para ficar no site:
// o que cada visitante pode ver ou alterar é decidido pelas regras do banco (supabase/schema.sql).
// A chave secreta NUNCA vai aqui — fica só no .env.local do computador.
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://lcobwrefrmtvowqmqoea.supabase.co'
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_7c3-UJ11CzQXydDO6HIbkQ_j5IQMASN'

export const BUCKET = 'motos'

/** URL pública de uma foto guardada como "id-da-moto/01.webp". */
export const urlFoto = (caminho) =>
  /^https?:\/\//.test(caminho) ? caminho : `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${caminho}`
