import { motion } from 'motion/react'
import { ArrowRight } from '@phosphor-icons/react'
import { EASE_OUT } from './Reveal.jsx'

// Antes e agora: as duas fotos inteiras, lado a lado
export default function AntesDepois({ antes, depois }) {
  const fotos = [
    { ...antes, tag: 'Antes', classe: 'ad-foto-antes', giro: -2 },
    { ...depois, tag: 'Agora', classe: 'ad-foto-agora', giro: 2 },
  ]

  return (
    <div className="ad-fotos">
      {fotos.map((f, i) => (
        <motion.figure
          key={f.tag}
          className={`ad-foto ${f.classe}`}
          initial={{ opacity: 0, y: 40, rotate: 0 }}
          whileInView={{ opacity: 1, y: 0, rotate: f.giro }}
          whileHover={{ rotate: 0, y: -6 }}
          viewport={{ once: true, margin: '-80px' }}
          transition={{ duration: 0.7, ease: EASE_OUT, delay: i * 0.15 }}
        >
          <span className="ad-tag">{f.tag}</span>
          <img src={f.src} alt={f.alt} width="1500" height="2000" loading="lazy" decoding="async" />
        </motion.figure>
      ))}
      <span className="ad-seta" aria-hidden="true"><ArrowRight size={26} weight="bold" /></span>
    </div>
  )
}
