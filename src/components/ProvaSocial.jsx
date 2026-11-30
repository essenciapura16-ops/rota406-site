import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowSquareOut, GoogleLogo, MagnifyingGlassPlus, Motorcycle, Quotes, Star, X } from '@phosphor-icons/react'
import { AVALIACOES, LINK_GOOGLE } from '../data/avaliacoes.js'
import Reveal, { EASE_OUT } from './Reveal.jsx'
import MultiColor from './MultiColor.jsx'

const CORES_AVATAR = ['#e10600', '#00a651', '#0057d9', '#ff6a00', '#7b2cbf']

// "Jean Carlos Dias de Oliveira" -> "Jean Carlos O." (preserva a privacidade do cliente)
function abreviar(nome) {
  const partes = nome.trim().split(/\s+/).filter((p) => !/^(de|da|do|dos|das|e)$/i.test(p))
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  if (partes.length <= 1) return cap(partes[0] ?? '')
  const primeiros = partes.length > 2 && partes[1].length > 2 ? 2 : 1
  return `${partes.slice(0, primeiros).map(cap).join(' ')} ${partes[partes.length - 1][0].toUpperCase()}.`
}

function Estrelas({ nota, tamanho = 18 }) {
  return (
    <motion.span
      className="stars"
      role="img"
      aria-label={`${nota} de 5 estrelas`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true }}
      transition={{ staggerChildren: 0.07, delayChildren: 0.2 }}
    >
      {Array.from({ length: 5 }, (_, i) => (
        <motion.span
          key={i}
          variants={{ hidden: { scale: 0, rotate: -90 }, show: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 500, damping: 15 } } }}
          style={{ display: 'inline-flex' }}
        >
          <Star size={tamanho} weight={i < nota ? 'fill' : 'regular'} aria-hidden="true" />
        </motion.span>
      ))}
    </motion.span>
  )
}

function Texto({ texto, limite }) {
  const [aberto, setAberto] = useState(false)
  const longo = texto.length > limite
  return (
    <>
      <p className={`review-text ${longo && !aberto ? 'is-clamped' : ''}`}>{texto}</p>
      {longo && (
        <button className="review-more" onClick={() => setAberto((a) => !a)} aria-expanded={aberto}>
          {aberto ? 'Mostrar menos' : 'Ler avaliação completa'}
        </button>
      )}
    </>
  )
}

function Card({ av, i, onFoto }) {
  return (
    <motion.article
      className={`review ${av.destaque ? 'is-featured' : ''} ${av.foto ? 'has-photo' : ''}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.6, ease: EASE_OUT, delay: (i % 3) * 0.08 }}
      whileHover={{ y: -6 }}
    >
      {av.foto && (
        <button className="review-photo" onClick={() => onFoto(av)} aria-label={`Ampliar foto enviada por ${abreviar(av.nome)}`}>
          <img src={av.foto} alt={`Foto do cliente ${abreviar(av.nome)} na Rota 406`} loading="lazy" decoding="async" width="898" height="1198" />
          <span className="review-zoom" aria-hidden="true"><MagnifyingGlassPlus size={20} weight="bold" /></span>
          {av.moto && (
            <span className="review-moto"><Motorcycle size={16} weight="fill" aria-hidden="true" /> {av.moto}</span>
          )}
        </button>
      )}
      <div className="review-body">
        <Quotes className="review-quote" size={44} weight="fill" aria-hidden="true" />
        <div className="review-head">
          <span className="avatar" style={{ background: CORES_AVATAR[i % CORES_AVATAR.length] }} aria-hidden="true">
            {av.nome.trim()[0].toUpperCase()}
          </span>
          <div>
            <strong className="review-name">{abreviar(av.nome)}</strong>
            <span className="review-meta">
              <GoogleLogo size={14} weight="bold" aria-hidden="true" /> Google · {av.quando}
            </span>
          </div>
        </div>
        <Estrelas nota={av.nota} />
        {!av.foto && av.moto && (
          <span className="review-moto inline"><Motorcycle size={16} weight="fill" aria-hidden="true" /> Comprou: {av.moto}</span>
        )}
        <Texto texto={av.texto} limite={av.destaque ? 420 : 220} />
      </div>
    </motion.article>
  )
}

function Lightbox({ av, onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    const opener = document.activeElement
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab') { e.preventDefault(); closeRef.current?.focus() }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
      opener?.focus?.()
    }
  }, [onClose])

  return (
    <motion.div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Foto de ${abreviar(av.nome)}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onClick={onClose}
    >
      <button ref={closeRef} className="modal-close" onClick={onClose} aria-label="Fechar foto">
        <X size={22} weight="bold" aria-hidden="true" />
      </button>
      <motion.figure
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, transition: { duration: 0.15 } }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        onClick={(e) => e.stopPropagation()}
      >
        <img src={av.foto} alt={`Foto do cliente ${abreviar(av.nome)} na Rota 406`} width="898" height="1198" />
        <figcaption>
          <Estrelas nota={av.nota} tamanho={16} /> {abreviar(av.nome)}{av.moto ? ` · ${av.moto}` : ''}
        </figcaption>
      </motion.figure>
    </motion.div>
  )
}

export default function ProvaSocial() {
  const [foto, setFoto] = useState(null)
  const fechar = useCallback(() => setFoto(null), [])

  return (
    <section id="avaliacoes" className="section provas" aria-labelledby="provas-title">
      <div className="container">
        <div className="provas-head">
          <Reveal>
            <h2 id="provas-title" className="section-title display">
              Quem compra, <MultiColor>recomenda</MultiColor>
            </h2>
            <p className="section-lead">Avaliações reais de clientes da Rota 406 no Google, do jeito que eles escreveram.</p>
          </Reveal>

          <Reveal delay={0.1} className="google-badge">
            <span className="google-badge-icon" aria-hidden="true"><GoogleLogo size={30} weight="bold" /></span>
            <div>
              <Estrelas nota={5} tamanho={22} />
              <p><b>Nota máxima</b> nas avaliações em destaque</p>
            </div>
            <a className="btn btn-primary" href={LINK_GOOGLE} target="_blank" rel="noopener noreferrer">
              Ver todas no Google <ArrowSquareOut size={18} weight="bold" aria-hidden="true" />
            </a>
          </Reveal>
        </div>

        <div className="reviews-grid">
          {AVALIACOES.map((av, i) => (
            <Card key={av.id} av={av} i={i} onFoto={setFoto} />
          ))}
        </div>

        <Reveal className="provas-cta">
          <p className="display">Sua história pode ser a próxima.</p>
          <a className="btn btn-primary btn-lg" href="#estoque">Escolher minha moto</a>
        </Reveal>
      </div>

      <AnimatePresence>{foto && <Lightbox key={foto.id} av={foto} onClose={fechar} />}</AnimatePresence>
    </section>
  )
}
