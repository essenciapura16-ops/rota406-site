import { useRef } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowRight, ArrowsLeftRight, CurrencyCircleDollar, SealCheck, Tag, WhatsappLogo } from '@phosphor-icons/react'
import { LOJA, linkWhatsApp } from '../data/loja.js'
import { EASE_OUT } from './Reveal.jsx'
import { useScrollVideo } from './useScrollVideo.js'

// Vídeo HD para telas deitadas; no celular, sequência de imagens verticais (79 quadros)
const VIDEO = { hd: '/videos/moto-1201-hd.mp4', quadros: { pasta: '/videos/quadros-1201', total: 79 } }

const lineVariants = {
  hidden: { y: '110%' },
  show: (i) => ({ y: '0%', transition: { duration: 0.8, ease: EASE_OUT, delay: 0.15 + i * 0.1 } }),
}

/** Faixa de opacidade/posição para cada frase ao longo da rolagem. */
function useFase(p, [a, b, c, d]) {
  const opacity = useTransform(p, [a, b, c, d], [0, 1, 1, 0])
  const y = useTransform(p, [a, b, c, d], [60, 0, 0, -60])
  return { opacity, y }
}

function Legenda({ p, faixa, lado = 'right', eyebrow, titulo, texto, Icon, cor }) {
  const { opacity, y } = useFase(p, faixa)
  const visivel = useTransform(opacity, (o) => (o > 0.02 ? 'visible' : 'hidden'))
  return (
    <motion.div className={`sv-caption ${lado}`} style={{ opacity, y, visibility: visivel }}>
      <span className="sv-chip" style={{ background: cor }}>
        <Icon size={18} weight="fill" aria-hidden="true" /> {eyebrow}
      </span>
      <h2 className="display sv-caption-title">{titulo}</h2>
      <p>{texto}</p>
    </motion.div>
  )
}

export default function Hero() {
  const secRef = useRef(null)
  const canvasRef = useRef(null)
  const reduz = useReducedMotion()
  const { pronto, irPara } = useScrollVideo(VIDEO, canvasRef)

  const { scrollYProgress } = useScroll({ target: secRef, offset: ['start start', 'end end'] })
  const suave = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })
  const p = reduz ? scrollYProgress : suave

  // O vídeo anda do início ao fim entre 0% e 92% da seção
  useMotionValueEvent(p, 'change', (v) => irPara(Math.min(1, v / 0.92)))

  // Bloco de abertura some no começo da rolagem
  const introOpacity = useTransform(p, [0, 0.14, 0.22], [1, 1, 0])
  const introY = useTransform(p, [0, 0.22], [0, -80])
  const introVis = useTransform(introOpacity, (o) => (o > 0.02 ? 'visible' : 'hidden'))
  const hintOpacity = useTransform(p, [0, 0.05], [1, 0])
  const barra = useTransform(p, [0, 1], [0, 1])

  // Final: logo + chamada
  const fim = useFase(p, [0.8, 0.9, 1.01, 1.02])
  const fimVis = useTransform(fim.opacity, (o) => (o > 0.02 ? 'visible' : 'hidden'))
  const escurece = useTransform(p, [0, 0.2, 0.8, 1], [0.55, 0.25, 0.25, 0.55])

  return (
    <section id="topo" ref={secRef} className="sv" aria-labelledby="hero-title">
      <div className="sv-sticky">
        <canvas ref={canvasRef} className="sv-canvas" aria-hidden="true" />
        {/* Capa: aparece na hora e fica no lugar se o vídeo não carregar */}
        <picture className={`sv-capa ${pronto ? 'is-oculta' : ''}`} aria-hidden="true">
          <source media="(max-aspect-ratio: 1/1)" srcSet="/videos/capa-1201-mobile.jpg" />
          <img src="/videos/capa-1201-hd.jpg" alt="" fetchpriority="high" decoding="async" />
        </picture>
        <motion.div className="sv-shade" style={{ opacity: escurece }} aria-hidden="true" />
        <div className="sv-gradient" aria-hidden="true" />

        {/* Abertura */}
        <motion.div className="container sv-intro" style={{ opacity: introOpacity, y: introY, visibility: introVis }}>
          <motion.span
            className="hero-badge"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="dot" aria-hidden="true" /> Estoque atualizado toda semana
          </motion.span>

          <motion.h1 id="hero-title" className="hero-title display" initial="hidden" animate="show">
            <span className="line"><motion.span className="italic" variants={lineVariants} custom={0}>A moto</motion.span></span>
            <span className="line"><motion.span className="italic outline" variants={lineVariants} custom={1}>que você</motion.span></span>
            <span className="line"><motion.span className="italic text-yellow" variants={lineVariants} custom={2}>confia.</motion.span></span>
          </motion.h1>

          <motion.p
            className="hero-sub"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.55, ease: EASE_OUT }}
          >
            Para a aventura que você merece. Motos 0km e seminovas multimarcas com procedência,
            preços abaixo da FIPE, financiamento e troca. Aqui no Rio Vermelho, em Florianópolis.
          </motion.p>

          <motion.div
            className="hero-actions"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7, ease: EASE_OUT }}
          >
            <motion.a href="#estoque" className="btn btn-yellow btn-lg" whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}>
              Ver estoque <ArrowRight size={20} weight="bold" aria-hidden="true" />
            </motion.a>
            <motion.a
              href={linkWhatsApp('Olá! Vim pelo site e quero uma moto. Pode me ajudar?')}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-ghost-light btn-lg"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <WhatsappLogo size={20} weight="fill" aria-hidden="true" /> {LOJA.whatsappExibicao}
            </motion.a>
          </motion.div>
        </motion.div>

        {/* Frases que aparecem durante a rolagem */}
        <div className="container sv-captions">
          <Legenda
            p={p}
            faixa={[0.2, 0.28, 0.4, 0.48]}
            lado="right"
            Icon={Tag}
            cor="var(--red)"
            eyebrow="Ofertas da semana"
            titulo={<>Abaixo da <span className="text-yellow">FIPE</span></>}
            texto="Preço justo de verdade. Negociação direta, sem enrolação."
          />
          <Legenda
            p={p}
            faixa={[0.44, 0.5, 0.56, 0.62]}
            lado="left"
            Icon={SealCheck}
            cor="var(--green)"
            eyebrow="Compra segura"
            titulo={<>Procedência <span className="text-yellow">garantida</span></>}
            texto="Documentação verificada e histórico conferido em cada moto."
          />
          <Legenda
            p={p}
            faixa={[0.62, 0.68, 0.74, 0.8]}
            lado="right"
            Icon={CurrencyCircleDollar}
            cor="var(--blue)"
            eyebrow="Financiamento e troca"
            titulo={<>Sua usada <span className="text-yellow">vale entrada</span></>}
            texto="Simulamos com vários bancos. A parcela que cabe no seu bolso."
          />
        </div>

        {/* Final */}
        <motion.div className="container sv-final" style={{ opacity: fim.opacity, y: fim.y, visibility: fimVis }}>
          <img src="/logo-rota406.png" alt="" className="sv-final-logo" width="648" height="385" />
          <p className="display sv-final-title">Bora <span className="text-yellow">rodar?</span></p>
          <div className="hero-actions" style={{ justifyContent: 'center', marginTop: 16 }}>
            <a href="#estoque" className="btn btn-yellow btn-lg">
              Escolher minha moto <ArrowRight size={20} weight="bold" aria-hidden="true" />
            </a>
            <a href="#financiamento" className="btn btn-ghost-light btn-lg">
              <ArrowsLeftRight size={20} weight="bold" aria-hidden="true" /> Simular troca
            </a>
          </div>
        </motion.div>

        <motion.a href="#estoque" className="sv-hint" style={{ opacity: hintOpacity }} aria-label="Pular a animação e ir ao estoque">
          ROLE PARA ACELERAR
          <motion.span animate={{ y: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity }} aria-hidden="true">
            <ArrowDown size={20} weight="bold" />
          </motion.span>
        </motion.a>

        <motion.div className="sv-progress" style={{ scaleX: barra }} aria-hidden="true" />
      </div>
    </section>
  )
}
