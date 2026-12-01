import { useEffect, useState } from 'react'
import { SUPABASE_KEY, SUPABASE_URL, urlFoto } from './supabaseConfig.js'

/**
 * Busca o estoque à venda no Supabase (só leitura, sem login).
 * Usa fetch direto na API para não carregar a biblioteca do Supabase no site público.
 */
export function useEstoque() {
  const [estado, setEstado] = useState({ motos: [], carregando: true, erro: false })

  useEffect(() => {
    const ctrl = new AbortController()
    const url =
      `${SUPABASE_URL}/rest/v1/motos?select=id,marca,modelo,ano,km,potencia,categoria,condicao,preco,fipe,destaque,cor,fotos` +
      '&vendida=eq.false&order=ordem.asc,criado_em.desc'
    fetch(url, { headers: { apikey: SUPABASE_KEY }, signal: ctrl.signal })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status))
        return r.json()
      })
      .then((linhas) =>
        setEstado({
          motos: linhas.map((m) => ({ ...m, fotos: (m.fotos ?? []).map(urlFoto) })),
          carregando: false,
          erro: false,
        }),
      )
      .catch((e) => {
        if (e.name !== 'AbortError') setEstado({ motos: [], carregando: false, erro: true })
      })
    return () => ctrl.abort()
  }, [])

  return estado
}
