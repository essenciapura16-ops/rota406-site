import { useEffect, useRef, useState } from 'react'

/**
 * Desenha um vídeo num <canvas> controlado pela rolagem.
 *
 * 1) Enquanto carrega: busca o tempo do vídeo direto (modo "seek").
 * 2) Em segundo plano, toca o vídeo mudo uma vez e captura cada quadro como JPEG
 *    (requestVideoFrameCallback). Depois disso a rolagem desenha quadro a quadro,
 *    sem esperar o decodificador: fica liso mesmo com vídeos comprimidos.
 */
export function useScrollVideo(src, canvasRef) {
  const [pronto, setPronto] = useState(false) // primeiro quadro desenhado
  const estado = useRef({
    video: null,
    frames: [], // { t, blob }
    capturado: false,
    cache: new Map(),
    alvo: 0, // progresso 0..1
    seeking: false,
    duracao: 0,
    ultimoDesenhado: -1,
  })

  useEffect(() => {
    const s = estado.current
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d', { alpha: false })
    let vivo = true

    const ajustarCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      const w = Math.round(canvas.clientWidth * dpr)
      const h = Math.round(canvas.clientHeight * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        s.ultimoDesenhado = -1
        if (s.capturado) desenharQuadro()
        else desenharVideo()
      }
    }

    // object-fit: cover dentro do canvas
    const pintar = (img, iw, ih) => {
      const cw = canvas.width
      const ch = canvas.height
      const esc = Math.max(cw / iw, ch / ih)
      const w = iw * esc
      const h = ih * esc
      // em telas estreitas (celular), mantém a moto (centro-esquerda) enquadrada
      const focoX = cw < ch ? 0.42 : 0.5
      ctx.drawImage(img, (cw - w) * focoX, (ch - h) / 2, w, h)
    }

    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.preload = 'auto'
    video.src = src
    s.video = video

    const desenharVideo = () => {
      if (video.readyState >= 2) {
        pintar(video, video.videoWidth, video.videoHeight)
        if (vivo) setPronto(true)
      }
    }

    const buscarTempo = () => {
      if (s.capturado || s.seeking || !s.duracao) return
      const t = s.alvo * (s.duracao - 0.05)
      if (Math.abs(video.currentTime - t) < 1 / 60) return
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
      const i = Math.min(n - 1, Math.max(0, Math.round(s.alvo * (n - 1))))
      if (i === s.ultimoDesenhado) return
      let bmp = s.cache.get(i)
      if (!bmp) {
        bmp = await createImageBitmap(s.frames[i].blob)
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

    function desenhar() {
      if (s.capturado) desenharQuadro()
      else buscarTempo()
    }
    s.desenhar = desenhar

    video.addEventListener('loadedmetadata', () => {
      s.duracao = video.duration
    })
    video.addEventListener('loadeddata', () => {
      ajustarCanvas()
      desenharVideo()
      capturar()
    }, { once: true })

    // Captura dos quadros em segundo plano (vídeo separado, mudo)
    const capturar = () => {
      const cap = document.createElement('video')
      if (!('requestVideoFrameCallback' in cap)) return
      cap.muted = true
      cap.playsInline = true
      cap.src = src
      const larg = Math.min(1280, Math.round(window.innerWidth * Math.min(window.devicePixelRatio || 1, 1.5)))
      const alt = Math.round((larg * 9) / 16)
      const tela = document.createElement('canvas')
      tela.width = larg
      tela.height = alt
      const tctx = tela.getContext('2d', { alpha: false })
      const frames = []
      const pendentes = []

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
        if (!vivo || frames.length < 20) return
        frames.sort((a, b) => a.t - b.t)
        s.frames = frames
        s.capturado = true
        s.ultimoDesenhado = -1
        desenharQuadro()
        cap.removeAttribute('src')
        cap.load()
      })
      cap.requestVideoFrameCallback(noQuadro)
      cap.play().catch(() => {}) // sem captura, segue no modo "seek"
    }

    const ro = new ResizeObserver(ajustarCanvas)
    ro.observe(canvas)

    return () => {
      vivo = false
      ro.disconnect()
      s.cache.forEach((b) => b.close?.())
      s.cache.clear()
      video.removeAttribute('src')
      video.load()
    }
  }, [src, canvasRef])

  const irPara = (p) => {
    const s = estado.current
    s.alvo = Math.min(1, Math.max(0, p))
    s.desenhar?.()
  }

  return { pronto, irPara }
}
