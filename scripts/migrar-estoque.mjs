// Migra o estoque atual (src/data/estoque.js + public/motos/) para o Supabase.
// Uso: node --env-file=.env.local scripts/migrar-estoque.mjs
// Pode rodar de novo: sobrescreve fotos e atualiza as motos com o mesmo id.
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { ESTOQUE } from '../src/data/estoque.js'

const URL = process.env.VITE_SUPABASE_URL
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!URL || !KEY) throw new Error('Faltam VITE_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY no .env.local')

const cab = { apikey: KEY, Authorization: `Bearer ${KEY}` }

async function enviarFoto(caminho, arquivo) {
  const corpo = await readFile(arquivo)
  const r = await fetch(`${URL}/storage/v1/object/motos/${caminho}`, {
    method: 'POST',
    headers: { ...cab, 'Content-Type': 'image/webp', 'x-upsert': 'true', 'Cache-Control': 'max-age=31536000' },
    body: corpo,
  })
  if (!r.ok) throw new Error(`foto ${caminho}: ${r.status} ${await r.text()}`)
}

const linhas = []
for (const [ordem, m] of ESTOQUE.entries()) {
  const pasta = path.join('public', 'motos', m.id)
  const arquivos = (await readdir(pasta)).filter((f) => f.endsWith('.webp')).sort()
  const fotos = []
  for (const f of arquivos) {
    const caminho = `${m.id}/${f}`
    await enviarFoto(caminho, path.join(pasta, f))
    fotos.push(caminho)
  }
  linhas.push({
    id: m.id, marca: m.marca, modelo: m.modelo, ano: m.ano, km: m.km, potencia: m.potencia ?? null,
    categoria: m.categoria, condicao: m.condicao, preco: m.preco, fipe: m.fipe, destaque: m.destaque,
    cor: m.cor, fotos, ordem, vendida: false,
  })
  console.log(`${m.id}: ${fotos.length} fotos`)
}

const r = await fetch(`${URL}/rest/v1/motos`, {
  method: 'POST',
  headers: { ...cab, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
  body: JSON.stringify(linhas),
})
if (!r.ok) throw new Error(`motos: ${r.status} ${await r.text()}`)
console.log(`OK: ${linhas.length} motos no Supabase`)
