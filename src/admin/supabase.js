import { createClient } from '@supabase/supabase-js'
import { SUPABASE_KEY, SUPABASE_URL } from '../lib/supabaseConfig.js'

// Cliente do painel: usa a chave pública + login do lojista.
// O que ele pode alterar é limitado pelas regras do banco (só e-mails da tabela admins).
export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, storageKey: 'rota406-painel' },
})
