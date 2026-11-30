import { motion } from 'motion/react'

// Paleta das letras de "MULTIMOTOS" na logo
const CORES = ['#e10600', '#00a651', '#ffffff', '#0057d9', '#ff6a00', '#ffd200']

/** Texto com cada letra em uma cor da logo, com contorno preto e entrada animada. */
export default function MultiColor({ children }) {
  const texto = String(children)
  let i = 0
  return (
    <motion.span
      className="multicolor"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-60px' }}
      transition={{ staggerChildren: 0.045 }}
    >
      <span className="sr-only">{texto}</span>
      {[...texto].map((ch, k) =>
        ch === ' ' ? (
          <span key={k} className="sp" aria-hidden="true" />
        ) : (
          <motion.span
            key={k}
            className="ch"
            aria-hidden="true"
            style={{ color: CORES[i++ % CORES.length] }}
            variants={{
              hidden: { opacity: 0, y: 30, rotate: -12 },
              show: { opacity: 1, y: 0, rotate: 0, transition: { type: 'spring', stiffness: 420, damping: 18 } },
            }}
          >
            {ch}
          </motion.span>
        ),
      )}
    </motion.span>
  )
}
