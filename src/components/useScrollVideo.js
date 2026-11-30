import { useEffect, useRef, useState } from 'react'

/**
 * Desenha um vídeo num <canvas> controlado pela rolagem.
 *
 * - Telas em pé (celular/tablet) usam um vídeo vertical, mais leve; telas deitadas usam o HD.
 * - Os vídeos são codificados com quadro-chave a cada 6–8 quadros e "faststart",
 *   para o celular conseguir buscar qualquer ponto rápido.
 * 1) Enquanto carrega: busca o tempo do vídeo direto (modo "seek").
 * 2) Em segundo plano, toca o vídeo mudo uma vez e captura cada quadro como JPEG
 *    (requestVideoFrameCallback). Depois a rolagem desenha quadro a quadro, sem esperar o decodificador.
 * iPhone: o Safari só decodifica depois de um play(); por isso o vídeo dá um play/pause
 * mudo ao carregar e de novo no primeiro toque na tela (Modo de Pouca Energia bloqueia o automático).
 */
const EM_PE = '(max-aspect-ratio: 1/1)'

function criarVideo(src) {
  const v = document.createElement('video')
  v.muted = true
  v.defaultMuted = true
  v.playsInline = true
  v.setAttribute('muted', '')
  v.setAttribute('playsinline', '')
  v.setAttribute('webkit-playsinline', '')
  v.preload = 'auto'
  v.crossOrigin = 'anonymous'
  // Fica no DOM, invisível: alguns navegadores móveis não decodificam vídeo solto
  Object.assign(v.style, {
    position: 'fixed', left: '0', top: '0', width: '2px', height: '2px',
    opacity: '0', pointerEvents: 'none', zIndex: '-1',
  })
  v.setAttribute('aria-hidden', 'true')
  v.src = src
  document.body.appendChild(v)
  return v
}

export function useScrollVideo({ hd, mobile }, canvasRef) {
  const [pronto, setPronto] = useState(false) // primeiro quadro desenhado
  const estado = useRef({ alvo: 0 })

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    const src = window.matchMedia(EM_PE).matches ? mobile : hd
    const s = estado.current
    Object.assign(s, {
      frames: [], capturado: false, cache: new Map(), seeking: false, duracao: 0, ultimoDesenhado: -1,
    })
    let vivo = true
    let capturando = false

    const ajustarCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (w && h && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w
        canvas.height = h
        s.ultimoDesenhado = -1
        if (s.capturado) desenharQuadro()
        else desenharVideo()
      }
    }

    // object-fit: cover dentro do canvas
    const pintar = (img, iw, ih) => {
      if (!iw || !ih) return
      const cw = canvas.width
      const ch = canvas.height
      const esc = Math.max(cw / iw, ch / ih)
      const w = iw * esc
      const h = ih * esc
      // vídeo deitado em tela em pé: mantém a moto (centro-esquerda) enquadrada
      const focoX = cw < ch && iw > ih ? 0.42 : 0.5
      ctx.drawImage(img, (cw - w) * focoX, (ch - h) / 2, w, h)
    }

    const video = criarVideo(src)

    const desenharVideo = () => {
      if (video.readyState >= 2 && video.videoWidth) {
        pintar(video, video.videoWidth, video.videoHeight)
        if (vivo) setPronto(true)
      }
    }

    // play/pause mudo: faz o Safari decodificar o primeiro quadro
    const destravar = () => {
      if (s.capturado) return
      const p = video.play()
      if (p && p.then) {
        p.then(() => {
          video.pause()
          if (!s.seeking) buscarTempo(true)
          desenharVideo()
          if (!capturando) capturar()
        }).catch(() => {})
      }
    }

    const buscarTempo = (forcar = false) => {
      if (s.capturado || s.seeking || !s.duracao) return
      const t = s.alvo * (s.duracao - 0.05)
      if (!forcar && Math.abs(video.currentTime - t) < 1 / 60) return
      s.seeking = true
      video.currentTime = t
    }
    video.addEventListener('seeked', () => {
      s.seeking = false
      if (!s.capturado) {
        desenharVideo()
        buscarTempo() // alcança o alvo mais recente
      }
    })

    const desenharQuadro = async () => {
      const n = s.frames.length
      if (!n) return
      const i = Math.min(n - 1, Math.max(0, Math.round(s.alvo * (n - 1))))
      if (i === s.ultimoDesenhado) return
      let bmp = s.cache.get(i)
      if (!bmp) {
        try {
          bmp = await createImageBitmap(s.frames[i].blob)
        } catch {
          return
        }
        s.cache.set(i, bmp)
        if (s.cache.size > 16) {
          const [k, velho] = s.cache.entries().next().value
          velho.close?.()
          s.cache.delete(k)
        }
      }
      if (!vivo) return
      const atual = Math.min(n - 1, Math.max(0, Math.round(s.alvo * (n - 1))))
      if (atual !== i && s.cache.has(atual)) return desenharQuadro()
      pintar(bmp, bmp.width, bmp.height)
      s.ultimoDesenhado = i
    }

    s.desenhar = () => {
      if (s.capturado) desenharQuadro()
      else buscarTempo()
    }

    video.addEventListener('loadedmetadata', () => {
      s.duracao = video.duration
      destravar()
    })
    video.addEventListener('loadeddata', () => {
      ajustarCanvas()
      desenharVideo()
      if (!capturando) capturar()
    })
    video.load()

    // Toque/clique (gesto válido no iPhone): destrava o vídeo se o navegador bloqueou o automático
    const GESTOS = ['touchend', 'pointerup', 'click']
    const aoInteragir = () => {
      if (s.capturado) return GESTOS.forEach((g) => window.removeEventListener(g, aoInteragir, opts))
      if (video.readyState < 2 || !capturando) destravar()
    }
    const opts = { passive: true }
    GESTOS.forEach((g) => window.addEventListener(g, aoInteragir, opts))

    // Captura dos quadros em segundo plano (outro vídeo, mudo)
    function capturar() {
      if (capturando || s.capturado || !vivo) return
      if (!('requestVideoFrameCallback' in HTMLVideoElement.prototype)) return
      if (!video.videoWidth) return
      capturando = true
      const cap = criarVideo(src)
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const maxLado = Math.max(window.innerWidth, window.innerHeight) * dpr
      const esc = Math.min(1, maxLado / Math.max(video.videoWidth, video.videoHeight), 1280 / Math.max(video.videoWidth, video.videoHeight))
      const larg = Math.round(video.videoWidth * esc)
      const alt = Math.round(video.videoHeight * esc)
      const tela = document.createElement('canvas')
      tela.width = larg
      tela.height = alt
      const tctx = tela.getContext('2d', { alpha: false })
      const frames = []
      const pendentes = []

      const limpar = () => {
        cap.removeAttribute('src')
        cap.load()
        cap.remove()
      }

      const noQuadro = (_agora, meta) => {
        if (!vivo) return
        tctx.drawImage(cap, 0, 0, larg, alt)
        const t = meta.mediaTime
        pendentes.push(
          new Promise((res) => tela.toBlob((blob) => { if (blob) frames.push({ t, blob }); res() }, 'image/jpeg', 0.82)),
        )
        if (!cap.ended) cap.requestVideoFrameCallback(noQuadro)
      }

      cap.addEventListener('ended', async () => {
        await Promise.all(pendentes)
        limpar()
        if (!vivo) return
        if (frames.length < 20) { capturando = false; return }
        frames.sort((a, b) => a.t - b.t)
        s.frames = frames
        s.capturado = true
        s.ultimoDesenhado = -1
        desenharQuadro()
      })
      cap.requestVideoFrameCallback(noQuadro)
      // Sem permissão para tocar: segue no modo "seek" e tenta de novo no próximo toque
      cap.play().catch(() => { capturando = false; limpar() })
    }

    const ro = new ResizeObserver(ajustarCanvas)
    ro.observe(canvas)

    return () => {
      vivo = false
      ro.disconnect()
      GESTOS.forEach((g) => window.removeEventListener(g, aoInteragir, opts))
      s.cache.forEach((b) => b.close?.())
      s.cache.clear()
      video.removeAttribute('src')
      video.load()
      video.remove()
    }
  }, [hd, mobile, canvasRef])

  const irPara = (p) => {
    const s = estado.current
    s.alvo = Math.min(1, Math.max(0, p))
    s.desenhar?.()
  }

  return { pronto, irPara }
}
