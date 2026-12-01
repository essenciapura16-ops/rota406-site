import { supabase } from './supabase.js'
import { BUCKET } from '../lib/supabaseConfig.js'

const MAX_LARG = 960
const MAX_ALT = 1280

/**
 * Reduz a foto no próprio celular antes de enviar (fotos de 3–5 MB viram ~100 KB).
 * Tenta WebP; se o navegador não souber gerar (Safari antigo), usa JPEG.
 */
export async function reduzirFoto(arquivo) {
  const bmp = await createImageBitmap(arquivo, { imageOrientation: 'from-image' }).catch(() => null)
  const fonte = bmp ?? (await carregarImagem(arquivo))
  const w0 = fonte.width
  const h0 = fonte.height
  const esc = Math.min(1, MAX_LARG / Math.min(w0, h0) , MAX_ALT / Math.max(w0, h0))
  const w = Math.round(w0 * esc)
  const h = Math.round(h0 * esc)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  canvas.getContext('2d').drawImage(fonte, 0, 0, w, h)
  bmp?.close?.()

  let blob = await new Promise((res) => canvas.toBlob(res, 'image/webp', 0.78))
  if (!blob || blob.type !== 'image/webp') blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', 0.82))
  return blob
}

function carregarImagem(arquivo) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(arquivo)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); res(img) }
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Não foi possível abrir a foto')) }
    img.src = url
  })
}

/** Envia uma foto já reduzida e devolve o caminho salvo (ex.: "xtz-150/1712345-0.webp"). */
export async function enviarFoto(idMoto, blob, n) {
  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg'
  const caminho = `${idMoto}/${Date.now()}-${n}.${ext}`
  const { error } = await supabase.storage.from(BUCKET).upload(caminho, blob, {
    contentType: blob.type,
    cacheControl: '31536000',
    upsert: false,
  })
  if (error) throw error
  return caminho
}

export async function apagarFotos(caminhos) {
  if (!caminhos.length) return
  const { error } = await supabase.storage.from(BUCKET).remove(caminhos)
  if (error) throw error
}
